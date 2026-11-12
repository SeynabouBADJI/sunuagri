import { Injectable } from '@angular/core';
import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NetworkService } from './network.service';
import { SyncQueueService } from './sync-queue.service';

/**
 * Intercepte les requêtes HTTP sortantes :
 * - si l'appareil est hors ligne (ou si la requête échoue pour cause réseau)
 *   ET que c'est une requête de modification (POST/PUT/DELETE),
 *   elle est mise en file d'attente au lieu d'échouer silencieusement.
 * - les requêtes de lecture (GET) ne sont pas mises en file : elles échouent
 *   normalement, et c'est aux données mises en cache localement (via Ionic
 *   Storage) de prendre le relais pour l'affichage hors ligne.
 */
@Injectable()
export class OfflineInterceptor implements HttpInterceptor {
  constructor(
    private network: NetworkService,
    private syncQueue: SyncQueueService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const isMutation = ['POST', 'PUT', 'DELETE'].includes(req.method);

    // Cas 1 : on sait déjà qu'on est hors ligne -> on met en file directement,
    // sans même tenter la requête.
    if (!this.network.isOnline && isMutation) {
      this.syncQueue.enqueue({
        method: req.method as 'POST' | 'PUT' | 'DELETE',
        url: req.url,
        body: req.body,
      });
      // On renvoie une réponse "optimiste" vide pour que l'UI puisse
      // continuer sans bloquer l'utilisateur (ex: afficher l'entrée du
      // carnet comme "en attente de synchronisation").
      return of({ type: 0 } as HttpEvent<any>);
    }

    // Cas 2 : on pensait être en ligne, mais la requête échoue quand même
    // (ex: perte de réseau en cours de trajet) -> on met en file après coup.
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        const isNetworkError = error.status === 0; // 0 = pas de réponse serveur
        if (isNetworkError && isMutation) {
          this.syncQueue.enqueue({
            method: req.method as 'POST' | 'PUT' | 'DELETE',
            url: req.url,
            body: req.body,
          });
          return of({ type: 0 } as HttpEvent<any>);
        }
        return throwError(() => error);
      })
    );
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Parcelle } from '../models/parcelle.model';
import { CacheService } from './cache.service';
import { SyncQueueService } from './sync-queue.service'; // ⚠️ Import

@Injectable({
  providedIn: 'root'
})
export class ParcelleService {

  private apiUrl = `${environment.apiUrl}/parcelles`;

  constructor(
    private http: HttpClient,
    private cache: CacheService,
    private syncQueue: SyncQueueService // ⚠️ Injection
  ) {}

  // Récupération (Hors-ligne géré par le cache)
  getParcellesParUtilisateur(utilisateurId: number): Observable<Parcelle[]> {
    const url = `${this.apiUrl}/utilisateur/${utilisateurId}`;
    const cleCache = `parcelles_cache_${utilisateurId}`;

    return this.http.get<Parcelle[]>(url).pipe(
      tap(data => this.cache.sauvegarder(cleCache, data)),
      catchError(error => {
        const dataCache = this.cache.recuperer(cleCache);
        return of(dataCache || []);
      })
    );
  }

  // AJOUT (Avec file d'attente si hors-ligne)
  ajouterParcelle(parcelle: Parcelle): Observable<any> {
    // On vérifie si on a internet
    if (!navigator.onLine) {
      console.warn('📴 Hors-ligne : ajout dans la file d\'attente');
      
      // On sauvegarde l'action pour plus tard
      this.syncQueue.ajouterAuQueue(this.apiUrl, parcelle);
      
      // On simule une réponse réussie pour l'interface utilisateur
      // (On ajoute un faux ID pour que ça s'affiche)
      const parcelleLocale = { ...parcelle, id: Date.now() };
      
      // On met à jour le cache local pour que la parcelle apparaisse
      const cacheKey = `parcelles_cache_${parcelle.utilisateurId}`;
      const parcellesLocales = this.cache.recuperer(cacheKey) || [];
      parcellesLocales.push(parcelleLocale);
      this.cache.sauvegarder(cacheKey, parcellesLocales);

      return of(parcelleLocale); // On renvoie la fausse réponse
    }

    // Si on a internet, on fait l'appel normal
    return this.http.post<Parcelle>(this.apiUrl, parcelle);
  }

  modifierParcelle(id: number, parcelle: Parcelle): Observable<Parcelle> {
    return this.http.put<Parcelle>(`${this.apiUrl}/${id}`, parcelle);
  }

  supprimerParcelle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
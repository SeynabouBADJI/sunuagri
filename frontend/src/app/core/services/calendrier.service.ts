// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';

// import { CalendrierCultural } from '../models/calendrier-cultural.model';
// import { environment } from '../../../environments/environment'; // ⚠️ AJOUTER CECI

// @Injectable({
//   providedIn: 'root'
// })
// export class CalendrierService {

//   // ⚠️ Utiliser apiUrl (minuscule) partout
//   private apiUrl = `${environment.apiUrl}/calendrier-cultural`;

//   constructor(private http: HttpClient) {}


//   creerCalendrier(calendrier: any): Observable<any> {
//     return this.http.post<any>(this.apiUrl, calendrier);
//   }

//   modifierCalendrier(id: number, calendrier: any): Observable<any> {
//     return this.http.put<any>(`${this.apiUrl}/${id}`, calendrier);
//   }


//   getCalendriers(): Observable<CalendrierCultural[]> {
//     return this.http.get<CalendrierCultural[]>(this.apiUrl).pipe(
//       // Si l'appel réussit, on sauvegarde dans le téléphone
//       tap(data => this.cache.sauvegarder('calendriers_cache', data)),
      
//       // Si l'appel échoue (hors-ligne), on lit ce qu'on avait sauvegardé
//       catchError(error => {
//         console.warn('Hors-ligne : chargement depuis le cache local');
//         const dataCache = this.cache.recuperer('calendriers_cache');
//         return of(dataCache || []); // Retourne le cache ou un tableau vide
//       })
//     );
//   }

//   getCalendrierById(id: number): Observable<CalendrierCultural> {
//     return this.http.get<CalendrierCultural>(
//       `${this.apiUrl}/${id}`
//     );
//   }

//   getCalendriersByPlante(planteId: number): Observable<CalendrierCultural[]> {
//     return this.http.get<CalendrierCultural[]>(
//       `${this.apiUrl}/plante/${planteId}`
//     );
//   }

//   getCalendriersByZone(zoneAgricole: string): Observable<CalendrierCultural[]> {
//     return this.http.get<CalendrierCultural[]>(
//       `${this.apiUrl}/zone/${encodeURIComponent(zoneAgricole)}`
//     );
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs'; // ⚠️ Ajout de 'of'
import { catchError, tap } from 'rxjs/operators'; // ⚠️ Ajout de 'tap' et 'catchError'

import { CalendrierCultural } from '../models/calendrier-cultural.model';
import { environment } from '../../../environments/environment';
import { CacheService } from './cache.service'; // ⚠️ Import du CacheService

@Injectable({
  providedIn: 'root'
})
export class CalendrierService {

  private apiUrl = `${environment.apiUrl}/calendrier-cultural`;

  // ⚠️ Injection du CacheService ici
  constructor(
    private http: HttpClient,
    private cache: CacheService 
  ) {}

  // Récupérer tous les calendriers (avec mode hors-ligne)
  getCalendriers(): Observable<CalendrierCultural[]> {
    return this.http.get<CalendrierCultural[]>(this.apiUrl).pipe(
      // Si succès, on sauvegarde dans le téléphone
      tap((data: CalendrierCultural[]) => this.cache.sauvegarder('calendriers_cache', data)),
      
      // Si échec (hors-ligne), on lit le cache
      catchError((error: any) => {
        console.warn('Hors-ligne : chargement depuis le cache local');
        const dataCache = this.cache.recuperer('calendriers_cache');
        return of(dataCache || []);
      })
    );
  }

  // Récupérer un calendrier par son ID (inchangé)
  getCalendrierById(id: number): Observable<CalendrierCultural> {
    return this.http.get<CalendrierCultural>(`${this.apiUrl}/${id}`);
  }

  // Récupérer les calendriers d'une plante (inchangé)
  getCalendriersByPlante(planteId: number): Observable<CalendrierCultural[]> {
    return this.http.get<CalendrierCultural[]>(`${this.apiUrl}/plante/${planteId}`);
  }

  // Récupérer les calendriers d'une zone (inchangé)
  getCalendriersByZone(zoneAgricole: string): Observable<CalendrierCultural[]> {
    return this.http.get<CalendrierCultural[]>(`${this.apiUrl}/zone/${encodeURIComponent(zoneAgricole)}`);
  }
}
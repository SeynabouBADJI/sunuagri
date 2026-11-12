import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { CalendrierCultural } from '../models/calendrier-cultural.model';
import { environment } from '../../../environments/environment'; // ⚠️ AJOUTER CECI

@Injectable({
  providedIn: 'root'
})
export class CalendrierService {

  // ⚠️ Utiliser apiUrl (minuscule) partout
  private apiUrl = `${environment.apiUrl}/calendrier-cultural`;

  constructor(private http: HttpClient) {}

  getCalendriers(): Observable<CalendrierCultural[]> {
    return this.http.get<CalendrierCultural[]>(this.apiUrl);
  }

  getCalendrierById(id: number): Observable<CalendrierCultural> {
    return this.http.get<CalendrierCultural>(
      `${this.apiUrl}/${id}`
    );
  }

  getCalendriersByPlante(planteId: number): Observable<CalendrierCultural[]> {
    return this.http.get<CalendrierCultural[]>(
      `${this.apiUrl}/plante/${planteId}`
    );
  }

  getCalendriersByZone(zoneAgricole: string): Observable<CalendrierCultural[]> {
    return this.http.get<CalendrierCultural[]>(
      `${this.apiUrl}/zone/${encodeURIComponent(zoneAgricole)}`
    );
  }
}
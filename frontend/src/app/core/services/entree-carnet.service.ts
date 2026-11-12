import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EntreeCarnet } from '../models/entree-carnet.model';

@Injectable({ providedIn: 'root' })
export class EntreeCarnetService {

  private apiUrl = `${environment.apiUrl}/entrees-carnet`;

  constructor(private http: HttpClient) {}

  getEntreesParParcelle(parcelleId: number): Observable<EntreeCarnet[]> {
    return this.http.get<EntreeCarnet[]>(`${this.apiUrl}/parcelle/${parcelleId}`);
  }

  ajouterEntree(entree: EntreeCarnet): Observable<EntreeCarnet> {
    return this.http.post<EntreeCarnet>(this.apiUrl, entree);
  }

  modifierEntree(id: number, entree: EntreeCarnet): Observable<EntreeCarnet> {
    return this.http.put<EntreeCarnet>(`${this.apiUrl}/${id}`, entree);
  }

  supprimerEntree(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
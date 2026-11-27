import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Plante {
  id: number;
  nomCommun: string;         // ⚠️ AJOUTER CETTE LIGNE
  categorie: string;
  nomScientifique?: string;
  famille?: string;
  cycleVegetatif?: number;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class PlanteService {
  private apiUrl = `${environment.apiUrl}/plantes`;

  constructor(private http: HttpClient) {}

  getPlantes(): Observable<Plante[]> {
    return this.http.get<Plante[]>(this.apiUrl);
  }
}
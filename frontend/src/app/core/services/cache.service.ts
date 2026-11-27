import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CacheService {
  
  // Sauvegarder les données
  sauvegarder(cle: string, donnees: any): void {
    localStorage.setItem(cle, JSON.stringify(donnees));
  }

  // Récupérer les données
  recuperer(cle: string): any {
    const data = localStorage.getItem(cle);
    return data ? JSON.parse(data) : null;
  }
}
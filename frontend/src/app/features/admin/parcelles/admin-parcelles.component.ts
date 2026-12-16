import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http'; // ⚠️ Import manquant
import { Observable } from 'rxjs'; // ⚠️ Import manquant
import { environment } from '../../../../environments/environment'; // ⚠️ Vérifie le bon nombre de "../"

import { IonicSharedModule } from '../../../shared/ionic-shared.module';

export interface ParcelleAdmin {
  id: number;
  nom: string;
  agriculteur: string; 
  superficie: number;
  localisation: string;
  culture?: string;       
  cultureActuelle?: string;
  dateCreation: string;
}

@Component({
  selector: 'app-admin-parcelles',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicSharedModule],
  templateUrl: './admin-parcelles.component.html',
  styleUrls: ['./admin-parcelles.component.scss']
})
export class AdminParcellesComponent implements OnInit {

  recherche = '';
  parcelles: ParcelleAdmin[] = [];
  chargement = true;

  // ⚠️ L'URL doit être en haut du composant
  private apiUrl = `${environment.apiUrl}/parcelles`;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.chargerParcelles();
  }

  chargerParcelles() {
    this.chargement = true;
    // Appel à l'API Spring Boot
    this.http.get<ParcelleAdmin[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.parcelles = data;
        this.chargement = false;
      },
      error: (err) => {
        console.error('Erreur chargement parcelles admin', err);
        this.chargement = false;
      }
    });
  }

  get parcellesFiltrees() {
    const terme = this.recherche.trim().toLowerCase();
    if (!terme) return this.parcelles;
    return this.parcelles.filter(p => 
      p.nom?.toLowerCase().includes(terme) || 
      p.agriculteur?.toLowerCase().includes(terme) ||
      p.localisation?.toLowerCase().includes(terme)
    );
  }

  supprimer(id: number) {
    if (confirm('Voulez-vous vraiment supprimer cette parcelle ?')) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          // On recharge la liste après suppression
          this.chargerParcelles(); 
        },
        error: (err) => console.error('Erreur suppression', err)
      });
    }
  }

  get totalSuperficie() {
    return this.parcelles.reduce((acc, curr) => acc + Number(curr.superficie || 0), 0).toFixed(2);
  }
}
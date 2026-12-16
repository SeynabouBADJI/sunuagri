import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { IonicSharedModule } from '../../../shared/ionic-shared.module';
import { environment } from '../../../../environments/environment';

export interface Plante {
  id: number;
  nomCommun: string;         // ⚠️ Changé de "nom" à "nomCommun"
  nomScientifique: string;
  famille: string;           // ⚠️ Changé de "categorie" à "famille"
  cycleVegetatif: number;    // ⚠️ Changé de "duree" à "cycleVegetatif"
  description: string;
}

@Component({
  selector: 'app-plantes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicSharedModule
  ],
  templateUrl: './plantes.component.html',
  styleUrls: ['./plantes.component.scss']
})
export class PlantesComponent implements OnInit {

  plantes: Plante[] = [];
  recherche = '';
  modalOuvert = false;
  modeEdition = false;
  formulaire: Plante = this.nouvellePlante();

  // ⚠️ Injection de HttpClient
  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.chargerPlantes();
  }

  private nouvellePlante(): Plante {
    return {
      id: 0,
      nomCommun: '',
      nomScientifique: '',
      famille: '',
      cycleVegetatif: 0,
      description: ''
    };
  }

  // ⚠️ Charge les plantes depuis le backend
  chargerPlantes(): void {
    this.http.get<Plante[]>(`${environment.apiUrl}/plantes`).subscribe({
      next: (data) => this.plantes = data,
      error: (err) => console.error('Erreur chargement plantes', err)
    });
  }

  get plantesFiltrees(): Plante[] {
    const terme = this.recherche.trim().toLowerCase();
    if (!terme) return this.plantes;
    return this.plantes.filter(plante =>
      plante.nomCommun.toLowerCase().includes(terme) ||
      plante.nomScientifique.toLowerCase().includes(terme) ||
      plante.famille.toLowerCase().includes(terme)
    );
  }

  get nombrePlantes(): number {
    return this.plantes.length;
  }

  get nombreCategories(): number {
    return new Set(this.plantes.map(p => p.famille)).size;
  }

  // Note : adapte cette logique selon ta vraie propriété (saison n'existe pas dans Plante)
  get nombreHivernage(): number {
    return 0; // À adapter si tu as un champ saison
  }

  ouvrirAjout(): void {
    this.modeEdition = false;
    this.formulaire = this.nouvellePlante();
    this.modalOuvert = true;
  }

  ouvrirEdition(plante: Plante): void {
    this.modeEdition = true;
    this.formulaire = { ...plante };
    this.modalOuvert = true;
  }

  fermerModal(): void {
    this.modalOuvert = false;
    this.formulaire = this.nouvellePlante();
    this.modeEdition = false;
  }

  // ⚠️ Enregistre via l'API (POST ou PUT)
  enregistrerPlante(): void {
    if (this.modeEdition) {
      this.http.put<Plante>(`${environment.apiUrl}/plantes/${this.formulaire.id}`, this.formulaire).subscribe({
        next: () => {
          this.fermerModal();
          this.chargerPlantes(); // ⚠️ Recharge la liste depuis le serveur
        },
        error: (err) => console.error('Erreur modification', err)
      });
    } else {
      this.http.post<Plante>(`${environment.apiUrl}/plantes`, this.formulaire).subscribe({
        next: () => {
          this.fermerModal();
          this.chargerPlantes(); // ⚠️ Recharge la liste
        },
        error: (err) => console.error('Erreur ajout', err)
      });
    }
  }

  // ⚠️ Supprime via l'API
  supprimerPlante(plante: Plante): void {
    if (!confirm(`Supprimer "${plante.nomCommun}" ?`)) return;
    
    this.http.delete(`${environment.apiUrl}/plantes/${plante.id}`).subscribe({
      next: () => this.chargerPlantes(),
      error: (err) => console.error('Erreur suppression', err)
    });
  }
}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicSharedModule } from '../../shared/ionic-shared.module';
import { PlanteService, Plante } from '../../core/services/plante.service';

// On définit l'interface pour typer nos cultures
interface Culture {
  nom: string;
  espacementPlants: number;
  espacementRang: number;
  semencesParPoquet: number;
}

@Component({
  selector: 'app-calculateur',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicSharedModule
  ],
  templateUrl: './calculateur.component.html',
  styleUrls: ['./calculateur.component.scss']
})
export class CalculateurComponent implements OnInit {

  // ===== VARIABLES =====
  cultures: Culture[] = [];
  cultureSelectionnee = 'Tomate';
  
  superficie = 100;
  uniteSuperficie: 'm2' | 'ha' = 'm2';

  espacementPlants = 0.50;
  espacementRang = 0.60;
  semencesParPoquet = 1;

  resultatCalcule = false;

  // ===== CONSTRUCTEUR =====
  constructor(private planteService: PlanteService) {}

  // ===== INITIALISATION =====
  ngOnInit(): void {
    this.chargerCulturesRestreintes();
  }

  // ===== CHARGEMENT DES CULTURES (FILTRÉES) =====
  chargerCulturesRestreintes() {
    this.planteService.getPlantes().subscribe({
      next: (plantesAdmin) => {
        // 1. On filtre pour ne garder QUE la tomate et la pomme de terre
        const plantesFiltrees = plantesAdmin.filter(p => 
          p.nomCommun.toLowerCase().includes('tomate') || 
          p.nomCommun.toLowerCase().includes('pomme de terre')
        );

        // 2. On associe les paramètres agronomiques (espacements) à chaque plante
        this.cultures = plantesFiltrees.map(plante => {
          // Valeurs par défaut si la plante n'est pas reconnue
          let espPlants = 0.50;
          let espRang = 0.60;
          let semences = 1;

          // On applique les vraies valeurs selon la culture
          if (plante.nomCommun.toLowerCase().includes('tomate')) {
            espPlants = 0.50;
            espRang = 0.60;
            semences = 1;
          } else if (plante.nomCommun.toLowerCase().includes('pomme de terre')) {
            espPlants = 0.30;
            espRang = 0.70;
            semences = 1;
          }

          return {
            nom: plante.nomCommun,
            espacementPlants: espPlants,
            espacementRang: espRang,
            semencesParPoquet: semences
          };
        });

        // 3. On sélectionne la première culture par défaut et on met à jour les champs
        if (this.cultures.length > 0) {
          this.cultureSelectionnee = this.cultures[0].nom;
          this.changerCulture();
        }
      },
      error: (err) => {
        console.error('Erreur chargement cultures', err);
        // En cas d'erreur réseau, on met un fallback (Tomate et Pomme de terre)
        this.cultures = [
          { nom: 'Tomate', espacementPlants: 0.50, espacementRang: 0.60, semencesParPoquet: 1 },
          { nom: 'Pomme de terre', espacementPlants: 0.30, espacementRang: 0.70, semencesParPoquet: 1 }
        ];
        this.changerCulture();
      }
    });
  }

  // ===== CALCULS =====
  get superficieEnM2(): number {
    return this.uniteSuperficie === 'ha'
      ? this.superficie * 10000
      : this.superficie;
  }

  get nombrePlants(): number {
    const surfaceOccupee = this.espacementPlants * this.espacementRang;
    if (this.superficieEnM2 <= 0 || surfaceOccupee <= 0) return 0;
    return Math.floor(this.superficieEnM2 / surfaceOccupee);
  }

  get nombreSemences(): number {
    return this.nombrePlants * this.semencesParPoquet;
  }

  get nombrePlantsParHectare(): number {
    const surfaceOccupee = this.espacementPlants * this.espacementRang;
    return surfaceOccupee > 0 ? Math.floor(10000 / surfaceOccupee) : 0;
  }

  // ===== ACTIONS =====
  changerCulture() {
    const culture = this.cultures.find(c => c.nom === this.cultureSelectionnee);
    if (culture) {
      this.espacementPlants = culture.espacementPlants;
      this.espacementRang = culture.espacementRang;
      this.semencesParPoquet = culture.semencesParPoquet;
    }
  }

  calculer(): void {
    if (
      this.superficie <= 0 ||
      this.espacementPlants <= 0 ||
      this.espacementRang <= 0 ||
      this.semencesParPoquet < 1
    ) {
      this.resultatCalcule = false;
      return;
    }
    this.resultatCalcule = true;
  }

  reinitialiser(): void {
    this.superficie = 100;
    this.uniteSuperficie = 'm2';
    this.resultatCalcule = false;
    if (this.cultures.length > 0) {
      this.cultureSelectionnee = this.cultures[0].nom;
      this.changerCulture();
    }
  }
}
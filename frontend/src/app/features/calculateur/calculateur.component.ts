
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicSharedModule } from '../../shared/ionic-shared.module';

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
export class CalculateurComponent {

  
cultures: Culture[] = [
  {
    nom: 'Tomate',
    espacementPlants: 0.50,
    espacementRang: 0.60,
    semencesParPoquet: 1
  },
  {
    nom: 'Pomme de terre',
    espacementPlants: 0.30,
    espacementRang: 0.70,
    semencesParPoquet: 1
  }
];

cultureSelectionnee = 'Tomate';
superficie = 100;
uniteSuperficie: 'm2' | 'ha' = 'm2';

espacementPlants = 0.50;
espacementRang = 0.60;
semencesParPoquet = 1;

reinitialiser(): void {
  this.cultureSelectionnee = 'Tomate';
  this.superficie = 100;
  this.uniteSuperficie = 'm2';
  this.changerCulture();
  this.resultatCalcule = false;
}


  resultatCalcule = false;

  get superficieEnM2(): number {
    return this.uniteSuperficie === 'ha'
      ? this.superficie * 10000
      : this.superficie;
  }

  get nombrePlants(): number {
    const surfaceOccupee =
      this.espacementPlants * this.espacementRang;

    if (this.superficieEnM2 <= 0 || surfaceOccupee <= 0) {
      return 0;
    }

    return Math.floor(this.superficieEnM2 / surfaceOccupee);
  }

  get nombreSemences(): number {
    return this.nombrePlants * this.semencesParPoquet;
  }

  get nombrePlantsParHectare(): number {
    const surfaceOccupee =
      this.espacementPlants * this.espacementRang;

    return surfaceOccupee > 0
      ? Math.floor(10000 / surfaceOccupee)
      : 0;
  }

  changerCulture() {
  const culture = this.cultures.find(c => c.nom === this.cultureSelectionnee);
  
  if (culture) {
    // On remplit les champs avec les valeurs recommandées pour cette culture
    this.espacementPlants = culture.espacementPlants || 0.3;
    this.espacementRang = culture.espacementRang || 0.8;
    this.semencesParPoquet = culture.semencesParPoquet || 2;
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

  
}

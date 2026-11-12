
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface CalendrierCultural {
  id: number;
  plante: string;
  periodeSemis: string;
  periodeRecolte: string;
  duree: number;
  saison: string;
}

@Component({
  selector: 'app-calendriers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calendriers.component.html',
  styleUrls: ['./calendriers.component.scss']
})
export class CalendriersComponent {
  recherche = '';
  afficherFormulaire = false;

  calendriers: CalendrierCultural[] = [
    {
      id: 1,
      plante: 'Arachide',
      periodeSemis: 'Juin - Juillet',
      periodeRecolte: 'Octobre - Novembre',
      duree: 100,
      saison: 'Hivernage'
    },
    {
      id: 2,
      plante: 'Mil',
      periodeSemis: 'Juin - Juillet',
      periodeRecolte: 'Septembre - Octobre',
      duree: 90,
      saison: 'Hivernage'
    },
    {
      id: 3,
      plante: 'Maïs',
      periodeSemis: 'Juin - Août',
      periodeRecolte: 'Septembre - Novembre',
      duree: 100,
      saison: 'Hivernage'
    },
    {
      id: 4,
      plante: 'Oignon',
      periodeSemis: 'Octobre - Novembre',
      periodeRecolte: 'Janvier - Mars',
      duree: 120,
      saison: 'Saison fraîche'
    }
  ];

  nouveauCalendrier: CalendrierCultural = this.formulaireVide();

  private formulaireVide(): CalendrierCultural {
    return {
      id: 0,
      plante: '',
      periodeSemis: '',
      periodeRecolte: '',
      duree: 90,
      saison: 'Hivernage'
    };
  }

  get calendriersFiltres(): CalendrierCultural[] {
    const terme = this.recherche.trim().toLowerCase();

    if (!terme) {
      return this.calendriers;
    }

    return this.calendriers.filter(c =>
      c.plante.toLowerCase().includes(terme) ||
      c.saison.toLowerCase().includes(terme)
    );
  }

  ouvrirFormulaire(): void {
    this.nouveauCalendrier = this.formulaireVide();
    this.afficherFormulaire = true;
  }

  fermerFormulaire(): void {
    this.afficherFormulaire = false;
  }

  enregistrer(): void {
    if (
      !this.nouveauCalendrier.plante.trim() ||
      !this.nouveauCalendrier.periodeSemis.trim() ||
      !this.nouveauCalendrier.periodeRecolte.trim() ||
      this.nouveauCalendrier.duree < 1
    ) {
      return;
    }

    this.calendriers = [
      ...this.calendriers,
      {
        ...this.nouveauCalendrier,
        id: Date.now()
      }
    ];

    this.afficherFormulaire = false;
  }

  supprimer(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer ce calendrier ?')) {
      this.calendriers = this.calendriers.filter(c => c.id !== id);
    }
  }

  get nombreHivernage(): number {
  return this.calendriers.filter(
    c => c.saison === 'Hivernage'
  ).length;
}
}

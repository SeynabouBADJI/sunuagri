import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicSharedModule } from '../../../shared/ionic-shared.module'; 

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
  imports: [CommonModule, FormsModule, IonicSharedModule],
  templateUrl: './calendriers.component.html',
  styleUrls: ['./calendriers.component.scss']
})
export class CalendriersComponent {
  recherche = '';
  afficherFormulaire = false;

  // ⚠️ NOUVELLE VARIABLE POUR SAVOIR SI ON EST EN MODE ÉDITION
  idEnCours: number | null = null;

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

  // ⚠️ MÉTHODE ADAPTÉE POUR ACCEPTER UN CALENDRIER (MODE ÉDITION)
  ouvrirFormulaire(calendrier?: CalendrierCultural): void {
    if (calendrier) {
      // Si on passe un calendrier, c'est une modification
      this.idEnCours = calendrier.id;
      this.nouveauCalendrier = { ...calendrier }; // Copie les données
    } else {
      // Sinon, c'est un ajout
      this.idEnCours = null;
      this.nouveauCalendrier = this.formulaireVide();
    }
    this.afficherFormulaire = true;
  }

  fermerFormulaire(): void {
    this.afficherFormulaire = false;
    this.idEnCours = null; // On réinitialise
  }

  // ⚠️ MÉTHODE ADAPTÉE POUR SAUVEGARDER (AJOUT OU MODIF)
  enregistrer(): void {
    if (
      !this.nouveauCalendrier.plante.trim() ||
      !this.nouveauCalendrier.periodeSemis.trim() ||
      !this.nouveauCalendrier.periodeRecolte.trim() ||
      this.nouveauCalendrier.duree < 1
    ) {
      return;
    }

    if (this.idEnCours) {
      // --- MODIFICATION ---
      this.calendriers = this.calendriers.map(c =>
        c.id === this.idEnCours ? { ...this.nouveauCalendrier, id: this.idEnCours! } : c
      );
    } else {
      // --- AJOUT ---
      this.calendriers = [
        ...this.calendriers,
        {
          ...this.nouveauCalendrier,
          id: Date.now() // Génère un ID unique basé sur le temps
        }
      ];
    }

    this.afficherFormulaire = false;
    this.idEnCours = null;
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
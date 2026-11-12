
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicSharedModule } from '../../../shared/ionic-shared.module';

export interface Plante {
  id: number;
  nom: string;
  nomScientifique: string;
  categorie: string;
  saison: string;
  duree: number;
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
export class PlantesComponent {

  // Liste des plantes (données de démonstration)
  plantes: Plante[] = [
    {
      id: 1,
      nom: 'Maïs',
      nomScientifique: 'Zea mays',
      categorie: 'Céréale',
      saison: 'Hivernage',
      duree: 90,
      description: 'Culture céréalière importante au Sénégal.'
    },
    {
      id: 2,
      nom: 'Tomate',
      nomScientifique: 'Solanum lycopersicum',
      categorie: 'Légume',
      saison: 'Contre-saison',
      duree: 100,
      description: 'Culture maraîchère destinée à la consommation.'
    },
    {
      id: 3,
      nom: 'Arachide',
      nomScientifique: 'Arachis hypogaea',
      categorie: 'Légumineuse',
      saison: 'Hivernage',
      duree: 100,
      description: 'Culture importante pour la production d’huile et les revenus agricoles.'
    },
    {
      id: 4,
      nom: 'Oignon',
      nomScientifique: 'Allium cepa',
      categorie: 'Légume',
      saison: 'Contre-saison',
      duree: 120,
      description: 'Culture maraîchère fréquemment produite en saison sèche.'
    },
    {
      id: 5,
      nom: 'Mil',
      nomScientifique: 'Pennisetum glaucum',
      categorie: 'Céréale',
      saison: 'Hivernage',
      duree: 100,
      description: 'Céréale adaptée aux conditions sèches du Sénégal.'
    }
  ];

  // Recherche
  recherche = '';

  // Gestion de la fenêtre modale
  modalOuvert = false;
  modeEdition = false;

  // Formulaire d'ajout ou de modification
  formulaire: Plante = this.nouvellePlante();

  // Génération d'un formulaire vide
  private nouvellePlante(): Plante {
    return {
      id: 0,
      nom: '',
      nomScientifique: '',
      categorie: '',
      saison: 'Hivernage',
      duree: 0,
      description: ''
    };
  }

  // Liste filtrée selon la recherche
  get plantesFiltrees(): Plante[] {
    const terme = this.recherche.trim().toLowerCase();

    if (!terme) {
      return this.plantes;
    }

    return this.plantes.filter(plante =>
      plante.nom.toLowerCase().includes(terme) ||
      plante.nomScientifique.toLowerCase().includes(terme) ||
      plante.categorie.toLowerCase().includes(terme) ||
      plante.saison.toLowerCase().includes(terme)
    );
  }

  // Nombre total de plantes
  get nombrePlantes(): number {
    return this.plantes.length;
  }

  // Nombre de catégories différentes
  get nombreCategories(): number {
    return new Set(
      this.plantes.map(plante => plante.categorie)
    ).size;
  }

  // Nombre de plantes cultivées en hivernage
  get nombreHivernage(): number {
    return this.plantes.filter(
      plante => plante.saison === 'Hivernage'
    ).length;
  }

  // Ouvrir le formulaire d'ajout
  ouvrirAjout(): void {
    this.modeEdition = false;
    this.formulaire = this.nouvellePlante();
    this.modalOuvert = true;
  }

  // Ouvrir le formulaire de modification
  ouvrirEdition(plante: Plante): void {
    this.modeEdition = true;
    this.formulaire = { ...plante };
    this.modalOuvert = true;
  }

  // Fermer le formulaire
  fermerModal(): void {
    this.modalOuvert = false;
    this.formulaire = this.nouvellePlante();
    this.modeEdition = false;
  }

  // Enregistrer une nouvelle plante ou les modifications
  enregistrerPlante(): void {
    const nom = this.formulaire.nom.trim();
    const categorie = this.formulaire.categorie.trim();

    if (!nom || !categorie || !this.formulaire.saison) {
      return;
    }

    const duree = Number(this.formulaire.duree);

    if (!Number.isFinite(duree) || duree <= 0) {
      return;
    }

    const planteEnregistree: Plante = {
      ...this.formulaire,
      nom,
      categorie,
      nomScientifique: this.formulaire.nomScientifique.trim(),
      description: this.formulaire.description.trim(),
      duree
    };

    if (this.modeEdition) {
      this.plantes = this.plantes.map(plante =>
        plante.id === planteEnregistree.id
          ? planteEnregistree
          : plante
      );
    } else {
      const nouvelId = this.plantes.length > 0
        ? Math.max(...this.plantes.map(plante => plante.id)) + 1
        : 1;

      this.plantes = [
        ...this.plantes,
        { ...planteEnregistree, id: nouvelId }
      ];
    }

    this.fermerModal();
  }

  // Supprimer une plante
  supprimerPlante(plante: Plante): void {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer la plante "${plante.nom}" ?`
    );

    if (!confirmation) {
      return;
    }

    this.plantes = this.plantes.filter(
      element => element.id !== plante.id
    );
  }
}

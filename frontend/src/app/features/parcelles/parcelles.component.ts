
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicSharedModule } from '../../shared/ionic-shared.module';
import { RouterLink } from '@angular/router';

import { Parcelle } from '../../core/models/parcelle.model';

import { ParcelleService } from '../../core/services/parcelle.service';
import { AuthService } from '../../core/services/auth.service';
import { EntreeCarnet } from '../../core/models/entree-carnet.model';
import { EntreeCarnetService } from '../../core/services/entree-carnet.service';

@Component({
  selector: 'app-parcelles',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicSharedModule,
    RouterLink
  ],
  templateUrl: './parcelles.component.html',
  styleUrls: ['./parcelles.component.scss']
})
export class ParcellesComponent implements OnInit {

  // ============================================================
  // PARCELLES
  // ============================================================

  parcelles: Parcelle[] = [];
  chargement = false;
  erreur = '';

  // Statistiques
  totalParcelles = 0;
  totalSuperficie = 0;

  // ============================================================
  // MODAL PARCELLE
  // ============================================================

  modalOuvert = false;
  modeEdition = false;
  parcelleSelectionnee: Parcelle | null = null;

  // Formulaire parcelle
  nom = '';
  superficie: number | null = null;
  culture = '';

  culturesDisponibles: string[] = [
    'Tomate',
    'Pomme de terre',
    'Oignon',
    'Maïs',
    'Arachide',
    'Riz',
    'Mil',
    'Sorgho',
    'Sésame',
    'Poivron',
    'Autre'
  ];

  localisation = '';
  notes = '';
  latitude: number | null = null;
  longitude: number | null = null;

  // ============================================================
  // CARNET
  // ============================================================

  carnetOuvert = false;
  entreesCarnet: EntreeCarnet[] = [];
  entreeEnEdition: EntreeCarnet | null = null;
  nouveauType: EntreeCarnet['type'] = 'OBSERVATION';
  nouvelleDescription = '';

  // ============================================================
  // CONSTRUCTEUR
  // ============================================================

  constructor(
    private parcelleService: ParcelleService,
    private authService: AuthService,
    private entreeCarnetService: EntreeCarnetService
  ) {}

  // ============================================================
  // INITIALISATION
  // ============================================================

  ngOnInit(): void {
    this.chargerParcelles();
  }

  // ============================================================
  // CHARGER LES PARCELLES
  // ============================================================

  chargerParcelles(): void {
    const utilisateur = this.authService.utilisateurCourant();

    if (!utilisateur) {
      this.erreur = 'Vous devez être connecté pour voir vos parcelles.';
      return;
    }

    this.chargement = true;
    this.erreur = '';

    this.parcelleService
      .getParcellesParUtilisateur(utilisateur.id)
      .subscribe({
        next: (parcelles) => {
          this.parcelles = parcelles;
          this.calculerStatistiques();
          this.chargement = false;
        },
        error: (err) => {
          console.error('Erreur chargement parcelles :', err);
          this.erreur = 'Impossible de charger vos parcelles.';
          this.chargement = false;
        }
      });
  }

  // ============================================================
  // STATISTIQUES
  // ============================================================

  calculerStatistiques(): void {
    this.totalParcelles = this.parcelles.length;

    this.totalSuperficie = this.parcelles.reduce(
      (total, parcelle) => total + Number(parcelle.superficie),
      0
    );

    this.totalSuperficie = Number(this.totalSuperficie.toFixed(2));
  }

  // ============================================================
  // AJOUTER UNE PARCELLE
  // ============================================================

  ouvrirAjout(): void {
    this.modeEdition = false;
    this.parcelleSelectionnee = null;

    this.nom = '';
    this.superficie = null;
    this.culture = '';
    this.localisation = '';
    this.notes = '';
    this.latitude = null;
    this.longitude = null;

    this.erreur = '';
    this.modalOuvert = true;
  }

  // ============================================================
  // MODIFIER UNE PARCELLE
  // ============================================================

  ouvrirModification(parcelle: Parcelle): void {
    console.log('Parcelle sélectionnée :', parcelle);
    this.modeEdition = true;
    this.parcelleSelectionnee = parcelle;

    this.nom = parcelle.nom;
    this.superficie = parcelle.superficie;
    this.culture = parcelle.culture ?? '';
    this.localisation = parcelle.localisation;
    this.notes = parcelle.notes ?? '';
    this.latitude = parcelle.latitude ?? null;
    this.longitude = parcelle.longitude ?? null;

    this.erreur = '';
    this.modalOuvert = true;
  }

  // ============================================================
  // FERMER LA MODAL
  // ============================================================

  fermerModal(): void {
    this.modalOuvert = false;
  }

  // ============================================================
  // POSITION GPS
  // ============================================================

  obtenirPosition(): void {
    if (!navigator.geolocation) {
      this.erreur =
        'La géolocalisation n\'est pas disponible sur cet appareil.';
      return;
    }

    this.erreur = '';

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.latitude = position.coords.latitude;
        this.longitude = position.coords.longitude;

        console.log(
          'Position GPS récupérée :',
          this.latitude,
          this.longitude
        );
      },
      (error) => {
        console.error('Erreur géolocalisation :', error);

        switch (error.code) {
          case error.PERMISSION_DENIED:
            this.erreur =
              'La permission de localisation a été refusée.';
            break;

          case error.POSITION_UNAVAILABLE:
            this.erreur =
              'La position actuelle est indisponible.';
            break;

          case error.TIMEOUT:
            this.erreur =
              'La récupération de la position a pris trop de temps.';
            break;

          default:
            this.erreur =
              'Impossible de récupérer votre position.';
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  }

  // ============================================================
  // ENREGISTRER UNE PARCELLE
  // ============================================================

  enregistrerParcelle(): void {
    const utilisateur = this.authService.utilisateurCourant();

    if (!utilisateur) {
      this.erreur = 'Vous devez être connecté.';
      return;
    }

    if (
      !this.nom.trim() ||
      this.superficie === null ||
      !Number.isFinite(Number(this.superficie)) ||
      this.superficie <= 0 ||
      !this.culture ||
      !this.localisation.trim()
    ) {
      this.erreur =
        'Veuillez remplir correctement les champs obligatoires.';
      return;
    }

    const parcelle: Parcelle = {
    id: this.modeEdition && this.parcelleSelectionnee
      ? this.parcelleSelectionnee.id
      : 0,

    utilisateurId: utilisateur.id,

    nom: this.nom.trim(),
    superficie: this.superficie,
    culture: this.culture,
    localisation: this.localisation.trim(),
    latitude: this.latitude ?? undefined,
    longitude: this.longitude ?? undefined,
    notes: this.notes.trim()
  };

    this.chargement = true;
    this.erreur = '';

    if (this.modeEdition && this.parcelleSelectionnee) {

      // MODIFICATION
      this.parcelleService
        .modifierParcelle(this.parcelleSelectionnee.id, parcelle)
        .subscribe({
          next: () => {
            this.fermerModal();
            this.chargerParcelles();
          },
          error: (err) => {
            console.error('Erreur modification :', err);
            this.erreur = 'Impossible de modifier la parcelle.';
            this.chargement = false;
          }
        });

    } else {

      // AJOUT
      this.parcelleService.ajouterParcelle(parcelle).subscribe({
        next: () => {
          this.fermerModal();
          this.chargerParcelles();
        },
        error: (err) => {
          console.error('Erreur ajout :', err);
          this.erreur = 'Impossible d\'ajouter la parcelle.';
          this.chargement = false;
        }
      });
    }
  }

  // ============================================================
  // SUPPRIMER UNE PARCELLE
  // ============================================================

  supprimerParcelle(parcelle: Parcelle): void {
    if (!parcelle.id) return;

    if (!confirm(`Voulez-vous vraiment supprimer "${parcelle.nom}" ?`)) {
      return;
    }

    this.chargement = true;

    this.parcelleService.supprimerParcelle(parcelle.id).subscribe({
      next: () => this.chargerParcelles(),
      error: (err) => {
        console.error('Erreur suppression :', err);
        this.erreur = 'Impossible de supprimer la parcelle.';
        this.chargement = false;
      }
    });
  }

  // ============================================================
  // CARNET : OUVRIR
  // ============================================================

  ouvrirCarnet(parcelle: Parcelle): void {
    this.parcelleSelectionnee = parcelle;
    this.entreeEnEdition = null;
    this.nouveauType = 'OBSERVATION';
    this.nouvelleDescription = '';
    this.entreesCarnet = [];
    this.carnetOuvert = true;

    if (parcelle.id) {
      this.entreeCarnetService
        .getEntreesParParcelle(parcelle.id)
        .subscribe({
          next: (entrees) => {
            this.entreesCarnet = entrees;
          },
          error: (err) => {
            console.error('Erreur chargement carnet :', err);
            this.entreesCarnet = [];
          }
        });
    }
  }

  // ============================================================
  // CARNET : FERMER
  // ============================================================

  fermerCarnet(): void {
    this.carnetOuvert = false;
    this.annulerEdition();
  }

  // ============================================================
  // CARNET : AJOUTER / MODIFIER UNE ENTRÉE
  // ============================================================

  validerEntree(): void {
    if (
      !this.nouvelleDescription.trim() ||
      !this.parcelleSelectionnee
    ) {
      return;
    }

    const entreeData: any = {
      date: new Date().toISOString().split('T')[0],
      type: this.nouveauType,
      description: this.nouvelleDescription.trim(),
      parcelleId: this.parcelleSelectionnee.id
    };

    if (this.entreeEnEdition) {

      // MODIFICATION
      this.entreeCarnetService
        .modifierEntree(this.entreeEnEdition.id, entreeData)
        .subscribe({
          next: () => this.rafraichirCarnet(),
          error: (err) =>
            console.error('Erreur modification carnet :', err)
        });

    } else {

      // AJOUT
      this.entreeCarnetService
        .ajouterEntree(entreeData)
        .subscribe({
          next: () => this.rafraichirCarnet(),
          error: (err) =>
            console.error('Erreur ajout carnet :', err)
        });
    }
  }

  // ============================================================
  // RAFRAÎCHIR LE CARNET
  // ============================================================

  private rafraichirCarnet(): void {
    if (this.parcelleSelectionnee?.id) {
      this.entreeCarnetService
        .getEntreesParParcelle(this.parcelleSelectionnee.id)
        .subscribe({
          next: (entrees) => {
            this.entreesCarnet = entrees;
          },
          error: (err) => {
            console.error('Erreur rafraîchissement carnet :', err);
          }
        });
    }

    this.annulerEdition();
  }

  // ============================================================
  // CARNET : MODIFIER UNE ENTRÉE
  // ============================================================

  modifierEntree(entree: EntreeCarnet): void {
    this.entreeEnEdition = entree;
    this.nouveauType = entree.type;
    this.nouvelleDescription = entree.description;
  }

  // ============================================================
  // CARNET : ANNULER UNE ÉDITION
  // ============================================================

  annulerEdition(): void {
    this.entreeEnEdition = null;
    this.nouveauType = 'OBSERVATION';
    this.nouvelleDescription = '';
  }

  // ============================================================
  // CARNET : SUPPRIMER UNE ENTRÉE
  // ============================================================

  supprimerEntree(entree: EntreeCarnet): void {
    if (!confirm('Voulez-vous supprimer cette entrée du carnet ?')) {
      return;
    }

    this.entreeCarnetService
      .supprimerEntree(entree.id)
      .subscribe({
        next: () => this.rafraichirCarnet(),
        error: (err) =>
          console.error('Erreur suppression carnet :', err)
      });
  }

  // ============================================================
  // UTILITAIRES
  // ============================================================

  nombreEntreesCarnet(parcelleId: number): number {
    return this.entreesCarnet.filter(
      entree => entree.parcelleId === parcelleId
    ).length;
  }

  culturesActuelles(parcelleId: number): string {
    // À connecter plus tard au service des plantations.
    const parcelle = this.parcelles.find(
      p => p.id === parcelleId
    );

    return parcelle?.culture || 'Aucune culture renseignée';
  }
}

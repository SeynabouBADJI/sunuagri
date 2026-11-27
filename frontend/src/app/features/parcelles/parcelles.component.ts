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
import { PlanteService, Plante } from '../../core/services/plante.service'; 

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
  // DONNÉES
  // ============================================================
  parcelles: Parcelle[] = [];
  plantesDisponibles: Plante[] = []; // Plantes venant de l'admin
  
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

  // ⚠️ UN SEUL OBJET POUR LE FORMULAIRE (Plus de doublons)
  nouvelleParcelle = {
    nom: '',
    superficie: null as number | null,
    localisation: '',
    notes: '',
    culture: ''
  };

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
    private entreeCarnetService: EntreeCarnetService,
    private planteService: PlanteService
  ) {}

  // ============================================================
  // INITIALISATION
  // ============================================================
  ngOnInit(): void {
    this.chargerParcelles();
    this.chargerPlantes(); 
  }

  chargerPlantes() {
    this.planteService.getPlantes().subscribe({
      next: (data) => this.plantesDisponibles = data,
      error: (err) => console.error('Erreur chargement plantes', err)
    });
  }

  chargerParcelles(): void {
    const utilisateur = this.authService.utilisateurCourant();
    if (!utilisateur) {
      this.erreur = 'Vous devez être connecté pour voir vos parcelles.';
      return;
    }

    this.chargement = true;
    this.erreur = '';

    this.parcelleService.getParcellesParUtilisateur(utilisateur.id).subscribe({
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

  calculerStatistiques(): void {
    this.totalParcelles = this.parcelles.length;
    this.totalSuperficie = this.parcelles.reduce(
      (total, parcelle) => total + Number(parcelle.superficie), 0
    );
    this.totalSuperficie = Number(this.totalSuperficie.toFixed(2));
  }

  // ============================================================
  // AJOUTER / MODIFIER
  // ============================================================
  ouvrirAjout(): void {
    this.modeEdition = false;
    this.parcelleSelectionnee = null;
    
    // On vide l'objet
    this.nouvelleParcelle = { nom: '', superficie: null, localisation: '', notes: '', culture: '' };
    this.latitude = null;
    this.longitude = null;
    this.erreur = '';
    this.modalOuvert = true;
  }

  ouvrirModification(parcelle: Parcelle): void {
    this.modeEdition = true;
    this.parcelleSelectionnee = parcelle;

    // On remplit l'objet
    this.nouvelleParcelle = {
      nom: parcelle.nom,
      superficie: parcelle.superficie,
      localisation: parcelle.localisation,
      notes: parcelle.notes ?? '',
      culture: parcelle.culture ?? ''
    };
    
    this.latitude = parcelle.latitude ?? null;
    this.longitude = parcelle.longitude ?? null;
    this.erreur = '';
    this.modalOuvert = true;
  }

  fermerModal(): void {
    this.modalOuvert = false;
  }

  // ============================================================
  // GPS
  // ============================================================
  obtenirPosition(): void {
    if (!navigator.geolocation) {
      this.erreur = 'La géolocalisation n\'est pas disponible.';
      return;
    }
    this.erreur = '';

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.latitude = position.coords.latitude;
        this.longitude = position.coords.longitude;
        console.log('GPS:', this.latitude, this.longitude);
      },
      (error) => {
        this.erreur = 'Impossible de récupérer votre position.';
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // ============================================================
  // ENREGISTRER
  // ============================================================
  enregistrerParcelle(): void {
    const utilisateur = this.authService.utilisateurCourant();
    if (!utilisateur) {
      this.erreur = 'Vous devez être connecté.';
      return;
    }

    // Vérification avec le nouvel objet
    if (
      !this.nouvelleParcelle.nom.trim() ||
      this.nouvelleParcelle.superficie === null ||
      this.nouvelleParcelle.superficie <= 0 ||
      !this.nouvelleParcelle.culture ||
      !this.nouvelleParcelle.localisation.trim()
    ) {
      this.erreur = 'Veuillez remplir correctement les champs obligatoires.';
      return;
    }

    const parcelle: Parcelle = {
      id: this.modeEdition && this.parcelleSelectionnee ? this.parcelleSelectionnee.id : 0,
      utilisateurId: utilisateur.id,
      nom: this.nouvelleParcelle.nom.trim(),
      superficie: this.nouvelleParcelle.superficie,
      culture: this.nouvelleParcelle.culture,
      localisation: this.nouvelleParcelle.localisation.trim(),
      latitude: this.latitude ?? undefined,
      longitude: this.longitude ?? undefined,
      notes: this.nouvelleParcelle.notes.trim()
    };

    this.chargement = true;
    this.erreur = '';

    if (this.modeEdition && this.parcelleSelectionnee) {
      this.parcelleService.modifierParcelle(this.parcelleSelectionnee.id, parcelle).subscribe({
        next: () => { this.fermerModal(); this.chargerParcelles(); },
        error: (err) => { this.erreur = 'Impossible de modifier.'; this.chargement = false; }
      });
    } else {
      this.parcelleService.ajouterParcelle(parcelle).subscribe({
        next: () => { this.fermerModal(); this.chargerParcelles(); },
        error: (err) => { this.erreur = 'Impossible d\'ajouter.'; this.chargement = false; }
      });
    }
  }

  // ============================================================
  // SUPPRIMER
  // ============================================================
  supprimerParcelle(parcelle: Parcelle): void {
    if (!parcelle.id) return;
    if (!confirm(`Voulez-vous vraiment supprimer "${parcelle.nom}" ?`)) return;

    this.chargement = true;
    this.parcelleService.supprimerParcelle(parcelle.id).subscribe({
      next: () => this.chargerParcelles(),
      error: (err) => { this.erreur = 'Impossible de supprimer.'; this.chargement = false; }
    });
  }

  // ============================================================
  // CARNET
  // ============================================================
  ouvrirCarnet(parcelle: Parcelle): void {
    this.parcelleSelectionnee = parcelle;
    this.entreeEnEdition = null;
    this.nouveauType = 'OBSERVATION';
    this.nouvelleDescription = '';
    this.entreesCarnet = [];
    this.carnetOuvert = true;

    if (parcelle.id) {
      this.entreeCarnetService.getEntreesParParcelle(parcelle.id).subscribe({
        next: (entrees) => this.entreesCarnet = entrees,
        error: () => this.entreesCarnet = []
      });
    }
  }

  fermerCarnet(): void {
    this.carnetOuvert = false;
    this.annulerEdition();
  }

  validerEntree(): void {
    if (!this.nouvelleDescription.trim() || !this.parcelleSelectionnee) return;

    const entreeData: any = {
      date: new Date().toISOString().split('T')[0],
      type: this.nouveauType,
      description: this.nouvelleDescription.trim(),
      parcelleId: this.parcelleSelectionnee.id
    };

    if (this.entreeEnEdition) {
      this.entreeCarnetService.modifierEntree(this.entreeEnEdition.id, entreeData).subscribe({
        next: () => this.rafraichirCarnet(),
        error: (err) => console.error(err)
      });
    } else {
      this.entreeCarnetService.ajouterEntree(entreeData).subscribe({
        next: () => this.rafraichirCarnet(),
        error: (err) => console.error(err)
      });
    }
  }

  private rafraichirCarnet(): void {
    if (this.parcelleSelectionnee?.id) {
      this.entreeCarnetService.getEntreesParParcelle(this.parcelleSelectionnee.id).subscribe({
        next: (entrees) => this.entreesCarnet = entrees
      });
    }
    this.annulerEdition();
  }

  modifierEntree(entree: EntreeCarnet): void {
    this.entreeEnEdition = entree;
    this.nouveauType = entree.type;
    this.nouvelleDescription = entree.description;
  }

  annulerEdition(): void {
    this.entreeEnEdition = null;
    this.nouveauType = 'OBSERVATION';
    this.nouvelleDescription = '';
  }

  supprimerEntree(entree: EntreeCarnet): void {
    if (!confirm('Voulez-vous supprimer cette entrée ?')) return;
    this.entreeCarnetService.supprimerEntree(entree.id).subscribe({
      next: () => this.rafraichirCarnet()
    });
  }

  nombreEntreesCarnet(parcelleId: number): number {
    return this.entreesCarnet.filter(entree => entree.parcelleId === parcelleId).length;
  }

  culturesActuelles(parcelleId: number): string {
    const parcelle = this.parcelles.find(p => p.id === parcelleId);
    return parcelle?.culture || 'Aucune culture renseignée';
  }
}
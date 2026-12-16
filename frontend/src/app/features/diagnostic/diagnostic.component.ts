import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicSharedModule } from '../../shared/ionic-shared.module';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { RouterLink } from '@angular/router';

import { DiagnosticService } from '../../core/services/diagnostic.service';
import { AuthService } from '../../core/services/auth.service';
import { DiagnosticAnalyseResponse } from '../../core/models/diagnostic-analyse.model';
import { OfflineDiagnosticService } from '../../core/services/offline-diagnostic.service';

@Component({
  selector: 'app-diagnostic',
  standalone: true,
  imports: [CommonModule, IonicSharedModule, RouterLink],
  templateUrl: './diagnostic.component.html',
  styleUrls: ['./diagnostic.component.scss'],
})
export class DiagnosticComponent implements OnInit {

  selectedImage: string | null = null;
  selectedFileName = '';
  isAnalyzing = false;
  diagnosticResult: DiagnosticAnalyseResponse | null = null;
  recentDiagnostics: DiagnosticAnalyseResponse[] = [];
  erreur = '';

  constructor(
    private diagnosticService: DiagnosticService,
    private auth: AuthService,
    private offlineAi: OfflineDiagnosticService
  ) {}

  ngOnInit() {
    this.offlineAi.chargerModele();
    this.recentDiagnostics = [];
  }

  // ==================== CAMERA ====================

  async takePhoto() {
    await this.ouvrirCamera(CameraSource.Camera);
  }

  async selectFromGallery() {
    await this.ouvrirCamera(CameraSource.Photos);
  }

  private async ouvrirCamera(source: CameraSource) {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        resultType: CameraResultType.DataUrl,
        source
      });
      this.selectedImage = photo.dataUrl ?? null;
      this.selectedFileName = `photo-${Date.now()}.jpg`;
      this.diagnosticResult = null;
      this.erreur = '';
    } catch (e) {
      console.warn('Camera indisponible', e);
      this.selectedImage = 'assets/mock/feuille-demo.jpg';
      this.selectedFileName = 'feuille-demo.jpg';
      this.diagnosticResult = null;
    }
  }

  removeImage() {
    this.selectedImage = null;
    this.selectedFileName = '';
    this.diagnosticResult = null;
    this.erreur = '';
  }

  // ==================== ANALYSE ====================

  async analyzeImage() {
    if (!this.selectedImage) return;

    this.isAnalyzing = true;
    this.erreur = '';
    this.diagnosticResult = null;

    const utilisateur = this.auth.utilisateurCourant();
    const utilisateurId = utilisateur?.id ?? 1;

    // 📴 CAS 1 : HORS-LIGNE
    if (!navigator.onLine) {
      console.log('📴 Mode hors-ligne : utilisation de l\'IA locale');
      
      const img = new Image();
      img.src = this.selectedImage;
      
      img.onload = async () => {
        try {
          const resultat = await this.offlineAi.predireImage(img);
          
          this.diagnosticResult = {
            success: true,
            maladie: {
              code: resultat.code,
              nom_fr: resultat.nom,
              culture: resultat.culture,
              saine: resultat.saine
            },
             maladieNom: resultat.nom,         // ⚠️ Ajouté pour que le HTML le trouve
            culture: resultat.culture,  
            confiance: resultat.confiance,
            top3: [],
            symptomes: resultat.symptomes,
            traitement: resultat.traitement,
            message: `Diagnostic local : ${resultat.nom}`
          } as any;
          
        } catch (error) {
          console.error('Erreur IA locale', error);
          this.erreur = 'Impossible d\'analyser l\'image en local.';
        } finally {
          this.isAnalyzing = false;
        }
      };
    } 
    // 🌐 CAS 2 : EN LIGNE
    else {
      console.log('🌐 Mode en ligne : appel à l\'API Spring Boot');
      
      this.diagnosticService.analyserImage(this.selectedImage, utilisateurId).subscribe({
        next: (res) => {
          this.diagnosticResult = res;
          this.isAnalyzing = false;
          this.recentDiagnostics = [res, ...this.recentDiagnostics].slice(0, 3);
        },
        error: (err) => {
          console.error('Erreur API', err);
          this.isAnalyzing = false;
          this.erreur = 'Impossible d\'analyser l\'image. Vérifiez votre connexion.';
        }
      });
    }
  }

  // ==================== NOUVEAU DIAGNOSTIC ====================

  newDiagnostic() {
    this.selectedImage = null;
    this.selectedFileName = '';
    this.diagnosticResult = null;
    this.erreur = '';
  }
}
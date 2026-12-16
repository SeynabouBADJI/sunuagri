// import { Injectable } from '@angular/core';
// import * as tf from '@tensorflow/tfjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class OfflineDiagnosticService {
//   private model: tf.LayersModel | null = null;

//   // ⚠️ L'ordre alphabétique exact de tes dossiers PlantVillage
//   private classes: string[] = [
//     'Potato___Early_blight',
//     'Potato___Late_blight',
//     'Potato___healthy',
//     'Tomato___Bacterial_spot',
//     'Tomato___Early_blight',
//     'Tomato___Late_blight',
//     'Tomato___Leaf_Mold',
//     'Tomato___Septoria_leaf_spot',
//     'Tomato___Target_Spot',
//     'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
//     'Tomato___Tomato_mosaic_virus',
//     'Tomato___healthy'
//   ];

//   async chargerModele() {
//     if (!this.model) {
//       console.log('🔄 Chargement du modèle IA local (hors-ligne)...');
//       try {
//         this.model = await tf.loadLayersModel('assets/tfjs_model/model.json');
//         console.log('✅ Modèle IA local chargé avec succès !');
//       } catch (error) {
//         console.error('❌ Erreur chargement modèle local', error);
//       }
//     }
//   }

//   async predireImage(imageElement: HTMLImageElement): Promise<{ maladie: string, confiance: number }> {
//     if (!this.model) await this.chargerModele();
//     if (!this.model) throw new Error("Modèle non chargé");

//     // 1. Convertir l'image en tenseur
//     let tensor = tf.browser.fromPixels(imageElement)
//       .resizeNearestNeighbor([224, 224])
//       .toFloat()
//       .expandDims(); // Ajoute la dimension du batch : [1, 224, 224, 3]

//     // ⚠️ NE PAS diviser par 255, le modèle contient déjà la couche Rescaling

//     // 2. Prédiction
//     const predictions = await this.model.predict(tensor) as tf.Tensor;
//     const values = await predictions.data();

//     // 3. Trouver la maladie avec le plus haut score
//     let maxIndex = 0;
//     let maxConfiance = 0;
//     for (let i = 0; i < values.length; i++) {
//       if (values[i] > maxConfiance) {
//         maxConfiance = values[i];
//         maxIndex = i;
//       }
//     }

//     // 4. Nettoyer la mémoire (crucial sur mobile)
//     tensor.dispose();
//     predictions.dispose();

//     return {
//       maladie: this.classes[maxIndex],
//       confiance: maxConfiance * 100
//     };
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import * as tf from '@tensorflow/tfjs';

export interface DiagnosticLocal {
  code: string;
  nom: string;
  culture: string;
  saine: boolean;
  symptomes: string;
  traitement: string;
  confiance: number;
}

@Injectable({ providedIn: 'root' })
export class OfflineDiagnosticService {
  private model: tf.LayersModel | null = null;
  private maladiesData: any[] = [];
  // Ordre des classes = ordre de l'entraînement (fichier classes.txt)
  private classes: string[] = [];
  private chargement: Promise<void> | null = null;

  constructor(private http: HttpClient) {}

  /** Charge le modèle, les classes et les données des maladies (une seule fois). */
  chargerModele(): Promise<void> {
    if (this.model && this.classes.length > 0) {
      return Promise.resolve();
    }
    if (!this.chargement) {
      this.chargement = this.initialiser().finally(() => {
        this.chargement = null;
      });
    }
    return this.chargement;
  }

  private async initialiser(): Promise<void> {
    console.log('🔄 Chargement du modèle IA local...');
    try {
      // 1. Modèle TensorFlow.js
      this.model = await tf.loadLayersModel('assets/tfjs_model/model.json');

      // 2. Ordre des classes (classes.txt copié dans src/assets/)
      const txt = await firstValueFrom(
        this.http.get('assets/classes.txt', { responseType: 'text' })
      );
      this.classes = (txt || '')
        .split(/\r?\n/)
        .map(s => s.trim())
        .filter(s => s.length > 0);

      // 3. Informations sur les maladies (symptômes, traitement, etc.)
      this.maladiesData =
        (await firstValueFrom(this.http.get<any[]>('assets/maladies-data.json'))) || [];

      console.log('📋 Classes:', this.classes.length, this.classes);
      console.log('📋 Maladies chargées:', this.maladiesData.length);

      // Contrôle de cohérence : chaque classe doit exister dans le JSON
      const absentes = this.classes.filter(
        c => !this.maladiesData.some(m => m.code === c)
      );
      if (absentes.length > 0) {
        console.warn('⚠️ Classes absentes de maladies-data.json :', absentes);
      }

      console.log('✅ Modèle IA local et données maladies chargés !');
    } catch (error) {
      this.model = null;
      console.error('❌ Erreur chargement', error);
      throw error;
    }
  }

  async predireImage(imageElement: HTMLImageElement): Promise<DiagnosticLocal> {
    await this.chargerModele();
    if (!this.model) throw new Error('Modèle non chargé');

    // Pixels bruts 0-255 : le Rescaling (1/255) est déjà dans le modèle.
    const tensor = tf.tidy(() =>
      tf.browser
        .fromPixels(imageElement)
        .resizeBilinear([224, 224])
        .toFloat()
        .expandDims(0)
    );

    let values: Float32Array | Int32Array | Uint8Array;
    try {
      const predictions = this.model.predict(tensor) as tf.Tensor;
      values = (await predictions.data()) as Float32Array;
      predictions.dispose();
    } finally {
      tensor.dispose();
    }

    let maxIndex = 0;
    let maxConfiance = 0;
    for (let i = 0; i < values.length; i++) {
      if (values[i] > maxConfiance) {
        maxConfiance = values[i];
        maxIndex = i;
      }
    }

    // Association par CODE (ordre de classes.txt), jamais par position dans le JSON
    const codePredit = this.classes[maxIndex];
    const maladieInfo = this.maladiesData.find(m => m.code === codePredit);
    console.log(
      '🔍 Index prédit:', maxIndex,
      '| Code:', codePredit,
      '| Maladie:', maladieInfo
    );

    return {
      code: codePredit || 'Inconnu',
      nom: maladieInfo?.nom || 'Inconnue',
      culture: maladieInfo?.culture || 'Inconnue',
      saine: maladieInfo?.saine || false,
      symptomes: maladieInfo?.symptomes || '',
      traitement: maladieInfo?.traitement || '',
      confiance: Math.round(maxConfiance * 100 * 100) / 100
    };
  }
}
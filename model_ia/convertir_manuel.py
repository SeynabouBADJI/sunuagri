import tensorflow as tf
import json
import os
import numpy as np

# Configuration
MODEL_PATH = 'models/sunuagri_model.h5'
OUTPUT_DIR = '../frontend/src/assets/tfjs_model'

print("🔄 Chargement du modèle...")
model = tf.keras.models.load_model(MODEL_PATH)

# Créer le dossier
os.makedirs(OUTPUT_DIR, exist_ok=True)

# 1. Sauvegarder l'architecture (model.json)
print("📝 Sauvegarde de l'architecture...")
model_json = json.loads(model.to_json())

# Ajouter les métadonnées nécessaires pour TensorFlow.js
model_json['format'] = 'layers-model'
model_json['generatedBy'] = 'Keras v2.20'
model_json['convertedBy'] = 'Manuel'

with open(os.path.join(OUTPUT_DIR, 'model.json'), 'w') as f:
    json.dump(model_json, f)

# 2. Sauvegarder les poids (weights.bin)
print("⚖️ Sauvegarde des poids...")
weights = model.get_weights()
weight_specs = []

with open(os.path.join(OUTPUT_DIR, 'weights.bin'), 'wb') as f:
    for i, w in enumerate(weights):
        w_flat = w.flatten().astype(np.float32)
        f.write(w_flat.tobytes())
        
        weight_specs.append({
            'name': f'weight_{i}',
            'shape': list(w.shape),
            'dtype': 'float32'
        })

# Ajouter les spécifications des poids dans le JSON
model_json['weightsManifest'] = [{
    'paths': ['weights.bin'],
    'weights': weight_specs
}]

# Réécrire le JSON avec les specs
with open(os.path.join(OUTPUT_DIR, 'model.json'), 'w') as f:
    json.dump(model_json, f)

print(f"✅ Conversion terminée ! Fichiers générés dans : {OUTPUT_DIR}")
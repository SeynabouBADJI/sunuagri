import tensorflow as tf
import tensorflowjs as tfjs
import os

# 1. Chemin de ton modèle entraîné
MODEL_PATH = 'models/sunuagri_model.h5'
# 2. Dossier de destination (dans le frontend Angular)
OUTPUT_DIR = '../frontend/src/assets/tfjs_model'

print("🔄 Chargement du modèle Keras...")
model = tf.keras.models.load_model(MODEL_PATH)

print(f"📦 Conversion vers TensorFlow.js dans {OUTPUT_DIR}...")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# 3. Conversion magique
tfjs.converters.save_keras_model(model, OUTPUT_DIR)

print("✅ Conversion réussie !")
print(f"Fichiers générés dans : {OUTPUT_DIR}")
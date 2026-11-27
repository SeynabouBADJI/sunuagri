import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
from sklearn.metrics import confusion_matrix, classification_report
import tensorflow as tf
import os

# ==========================================
# 1. CONFIGURATION DES CHEMINS
# ==========================================
MODEL_PATH = 'models/sunuagri_model.h5'
DATA_DIR = 'data/processed'
CLASSES_PATH = 'models/classes.txt'
IMG_SIZE = (224, 224)
BATCH_SIZE = 32

# ==========================================
# 2. GÉNÉRATION DES COURBES (ACCURACY / LOSS)
# ==========================================
# Remplace ces listes par TES vraies valeurs si tu ne les as pas sauvegardées en JSON.
# (Ce sont les valeurs que tu m'avais collées dans le terminal)

# Phase 1 : Transfer Learning (15 epochs)
acc_phase1 = [0.7212, 0.8425, 0.8592, 0.8705, 0.8778, 0.8765, 0.8825, 0.8807, 0.8885, 0.8866, 0.8870, 0.8896, 0.8903, 0.8877, 0.8881]
val_acc_phase1 = [0.8417, 0.8640, 0.8683, 0.8849, 0.8838, 0.8752, 0.8905, 0.8913, 0.8776, 0.8967, 0.9047, 0.9023, 0.9007, 0.8838, 0.8884]
loss_phase1 = [0.8581, 0.4794, 0.4205, 0.3835, 0.3617, 0.3545, 0.3457, 0.3457, 0.3306, 0.3354, 0.3276, 0.3257, 0.3213, 0.3256, 0.3218]
val_loss_phase1 = [0.5050, 0.4181, 0.3960, 0.3557, 0.3452, 0.3748, 0.3290, 0.3184, 0.3449, 0.3040, 0.2843, 0.2872, 0.2938, 0.3397, 0.3234]

# Phase 2 : Fine-tuning (10 epochs)
acc_phase2 = [0.7490, 0.8540, 0.8715, 0.8927, 0.9027, 0.9041, 0.9084, 0.9132, 0.9153, 0.9251]
val_acc_phase2 = [0.8983, 0.8873, 0.8927, 0.8919, 0.9002, 0.9093, 0.9139, 0.9214, 0.9233, 0.9265]
loss_phase2 = [0.9858, 0.4475, 0.3719, 0.3183, 0.2872, 0.2793, 0.2639, 0.2461, 0.2433, 0.2245]
val_loss_phase2 = [0.3056, 0.3529, 0.3274, 0.3260, 0.2963, 0.2697, 0.2568, 0.2400, 0.2297, 0.2209]

# Fusion des phases
epochs_p1 = range(1, len(acc_phase1) + 1)
epochs_p2 = range(len(acc_phase1) + 1, len(acc_phase1) + len(acc_phase2) + 1)

fig, axes = plt.subplots(1, 2, figsize=(16, 6))

# Graphique Accuracy
axes[0].plot(epochs_p1, acc_phase1, label='Train (Phase 1)', color='blue')
axes[0].plot(epochs_p1, val_acc_phase1, label='Validation (Phase 1)', color='blue', linestyle='--')
axes[0].plot(epochs_p2, acc_phase2, label='Train (Phase 2)', color='green')
axes[0].plot(epochs_p2, val_acc_phase2, label='Validation (Phase 2)', color='green', linestyle='--')
axes[0].axvline(x=15.5, color='red', linestyle=':', label='Début Fine-tuning')
axes[0].set_title('Courbe de Précision (Accuracy)')
axes[0].set_xlabel('Epochs')
axes[0].set_ylabel('Précision')
axes[0].legend()
axes[0].grid(True, alpha=0.3)

# Graphique Loss
axes[1].plot(epochs_p1, loss_phase1, label='Train (Phase 1)', color='blue')
axes[1].plot(epochs_p1, val_loss_phase1, label='Validation (Phase 1)', color='blue', linestyle='--')
axes[1].plot(epochs_p2, loss_phase2, label='Train (Phase 2)', color='green')
axes[1].plot(epochs_p2, val_loss_phase2, label='Validation (Phase 2)', color='green', linestyle='--')
axes[1].axvline(x=15.5, color='red', linestyle=':', label='Début Fine-tuning')
axes[1].set_title('Courbe de Perte (Loss)')
axes[1].set_xlabel('Epochs')
axes[1].set_ylabel('Perte')
axes[1].legend()
axes[1].grid(True, alpha=0.3)

plt.tight_layout()
os.makedirs('models/graphiques', exist_ok=True)
plt.savefig('models/graphiques/courbes_entrainement.png', dpi=300)
print("✅ Courbes sauvegardées dans models/graphiques/courbes_entrainement.png")

# ==========================================
# 3. GÉNÉRATION DE LA MATRICE DE CONFUSION
# ==========================================
print("\n🔄 Génération de la matrice de confusion...")

# Charger le modèle
model = tf.keras.models.load_model(MODEL_PATH)

# Charger les classes
with open(CLASSES_PATH, 'r', encoding='utf-8') as f:
    class_names = [line.strip() for line in f.readlines()]

# Créer un dataset de test (10% des données)
test_ds = tf.keras.utils.image_dataset_from_directory(
    DATA_DIR,
    validation_split=0.1, # On prend 10% pour le test final
    subset="validation",
    seed=123,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE
)

# Prédictions
y_true = []
y_pred = []

for images, labels in test_ds:
    preds = model.predict(images, verbose=0)
    y_true.extend(labels.numpy())
    y_pred.extend(np.argmax(preds, axis=1))

# Matrice de confusion
cm = confusion_matrix(y_true, y_pred)

# Affichage
plt.figure(figsize=(12, 10))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
            xticklabels=class_names, yticklabels=class_names)
plt.title('Matrice de Confusion - Diagnostic SunuAgri')
plt.ylabel('Vraie classe')
plt.xlabel('Classe prédite')
plt.xticks(rotation=45, ha='right')
plt.tight_layout()
plt.savefig('models/graphiques/matrice_confusion.png', dpi=300)
print("✅ Matrice de confusion sauvegardée dans models/graphiques/matrice_confusion.png")

# ==========================================
# 4. RAPPORT DE CLASSIFICATION (Précision / Rappel / F1)
# ==========================================
print("\n📊 Rapport de classification :")
print(classification_report(y_true, y_pred, target_names=class_names))
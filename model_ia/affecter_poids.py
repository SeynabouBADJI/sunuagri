import h5py, shutil, os, numpy as np, tensorflow as tf, tensorflowjs as tfjs

SRC = "models/sunuagri_model.h5"
OUT = "../frontend/src/assets/tfjs_model"
BAK = "../frontend/tfjs_model_old"

# 1. Reconstruction (1/255 lu dans le fichier)
inp = tf.keras.Input(shape=(224, 224, 3))
x = tf.keras.layers.Rescaling(0.00392156862745098, 0.0, name="rescaling")(inp)
base = tf.keras.applications.MobileNetV2(input_shape=(224, 224, 3), include_top=False, weights=None)
base._name = "mobilenetv2_1.00_224"
x = base(x)
x = tf.keras.layers.GlobalAveragePooling2D(name="global_average_pooling2d")(x)
x = tf.keras.layers.Dropout(0.3, name="dropout")(x)
out = tf.keras.layers.Dense(12, activation="softmax", name="dense")(x)
m = tf.keras.Model(inp, out)

# 2. Lecture des poids du fichier, indexés par "couche/poids"
arrays = {}
with h5py.File(SRC, "r") as f:
    def visit(name, obj):
        if isinstance(obj, h5py.Dataset) and name.startswith(("mobilenetv2_1.00_224/", "dense/")):
            key = "/".join(name.split("/")[-2:])
            arrays[key] = obj[()]
    f["model_weights"].visititems(visit)
print("TABLEAUX LUS", len(arrays))

# 3. Affectation
def assign(layer):
    n = 0
    for w in layer.weights:
        key = w.name.split(":")[0]
        key = "/".join(key.split("/")[-2:])
        if key not in arrays:
            key = key.replace("depthwise_kernel", "kernel")
        if key not in arrays:
            raise SystemExit(f"MANQUANT: {w.name} (cle {key})")
        a = arrays[key]
        if tuple(a.shape) != tuple(w.shape):
            raise SystemExit(f"FORME: {w.name} modele={tuple(w.shape)} fichier={a.shape}")
        w.assign(a)
        n += 1
    return n

total = sum(assign(l) for l in base.layers) + assign(m.get_layer("dense"))
print("POIDS AFFECTES", total, "sur", len(m.weights))

# 4. Test rapide : la sortie doit sommer à 1
p = m.predict(np.random.rand(1, 224, 224, 3).astype("float32") * 255, verbose=0)
print("SOMME SORTIE", float(p.sum()), "NB CLASSES", p.shape[1])

# 5. Sauvegarde de l'ancien export puis export propre
if os.path.isdir(OUT):
    if os.path.isdir(BAK):
        shutil.rmtree(BAK)
    shutil.move(OUT, BAK)
tfjs.converters.save_keras_model(m, OUT)
print("EXPORT OK")

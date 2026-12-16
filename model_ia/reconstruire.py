import json, h5py, tensorflow as tf, tensorflowjs as tfjs

SRC = "models/sunuagri_model.h5"
OUT = "../frontend/src/assets/tfjs_model/"

with h5py.File(SRC, "r") as f:
    cfg = f.attrs["model_config"]
    if isinstance(cfg, bytes):
        cfg = cfg.decode()
    cfg = json.loads(cfg)
    resc = [l["config"] for l in cfg["config"]["layers"] if l["class_name"] == "Rescaling"][0]
    scale, offset = resc["scale"], resc["offset"]
    print("RESCALING", scale, offset)

    inp = tf.keras.Input(shape=(224, 224, 3))
    x = tf.keras.layers.Rescaling(scale, offset, name="rescaling")(inp)
    base = tf.keras.applications.MobileNetV2(
        input_shape=(224, 224, 3), include_top=False, weights=None)
    base._name = "mobilenetv2_1.00_224"
    x = base(x)
    x = tf.keras.layers.GlobalAveragePooling2D(name="global_average_pooling2d")(x)
    x = tf.keras.layers.Dropout(0.3, name="dropout")(x)
    out = tf.keras.layers.Dense(12, activation="softmax", name="dense")(x)
    m = tf.keras.Model(inp, out)
    print("PARAMS", m.count_params())

    try:
        m.load_weights(SRC)
        print("LOAD_WEIGHTS OK")
    except Exception as e:
        print("LOAD_WEIGHTS ECHEC:", repr(e)[:300])
        paths = []
        f["model_weights"].visititems(lambda n, o: paths.append((n, getattr(o, "shape", None))) if isinstance(o, h5py.Dataset) else None)
        with open("structure_poids.txt", "w") as g:
            for p in paths:
                g.write(f"{p}\n")
        print("Structure écrite dans structure_poids.txt:", len(paths), "tableaux")
        raise SystemExit(1)

tfjs.converters.save_keras_model(m, OUT)
print("EXPORT OK")

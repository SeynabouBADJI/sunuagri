import json, h5py, tensorflow as tf, tensorflowjs as tfjs

with h5py.File("models/sunuagri_model.h5", "r") as f:
    cfg = f.attrs["model_config"]
    if isinstance(cfg, bytes):
        cfg = cfg.decode()
    cfg = json.loads(cfg)

def fix(o):
    if isinstance(o, dict):
        if "batch_shape" in o:
            o["batch_input_shape"] = o.pop("batch_shape")
        o.pop("optional", None)
        o.pop("input_axes", None)
        o.pop("output_axes", None)
        if "seed" in o:
            o.pop("data_format", None)
            o.pop("value_range", None)
        d = o.get("dtype")
        if isinstance(d, dict) and "config" in d:
            o["dtype"] = d["config"].get("name", "float32")
        for v in list(o.values()):
            fix(v)
    elif isinstance(o, list):
        for v in o:
            fix(v)

fix(cfg)
m = tf.keras.models.model_from_json(json.dumps(cfg))
m.load_weights("models/sunuagri_model.h5")
m.summary()
tfjs.converters.save_keras_model(m, "../frontend/src/assets/tfjs_model/")
print("EXPORT OK")

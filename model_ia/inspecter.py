import json, h5py

with h5py.File("models/sunuagri_model.h5", "r") as f:
    cfg = f.attrs["model_config"]
    if isinstance(cfg, bytes):
        cfg = cfg.decode()
    cfg = json.loads(cfg)
    print("TYPE", cfg["class_name"])
    keys = ("units", "activation", "rate", "factor", "mode", "trainable", "batch_shape", "pool_size")
    for l in cfg["config"]["layers"]:
        c = l["config"]
        print(l["class_name"], c.get("name"), {k: c[k] for k in keys if k in c})
        if "layers" in c:
            inner = c["layers"]
            print("   couches internes:", len(inner))
            if len(inner) < 12:
                for i in inner:
                    print("   -", i["class_name"], i["config"].get("name"),
                          {k: i["config"][k] for k in keys if k in i["config"]})
    print("WEIGHTS", list(f["model_weights"].keys()))

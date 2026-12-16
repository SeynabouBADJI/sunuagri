import numpy as np, tensorflow as tf
from PIL import Image

img = np.array(Image.open("image_test.jpg").convert("RGB").resize((224, 224)), dtype="float32")[None]
it = tf.lite.Interpreter(model_path="models/sunuagri_model.tflite")
it.allocate_tensors()
i, o = it.get_input_details()[0], it.get_output_details()[0]
it.set_tensor(i["index"], img)
it.invoke()
p = it.get_tensor(o["index"])[0]
classes = open("models/classes.txt").read().split()
print("TFLITE:", classes[int(p.argmax())], round(float(p.max()), 3))

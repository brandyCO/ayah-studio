# Harakat check server for Google Cloud Run. The FULL model (fp32, owner decision 13 Dec: no shrinking; same speed as
# the 4-bit one on CPU, 16 Dec test) is baked into the image, checked by its SHA-256, so a cold start never downloads it.
FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir onnxruntime==1.29.0 numpy==2.5.3
RUN python -c "import hashlib, urllib.request; \
u = 'https://github.com/brandyCO/Automater/releases/download/harakat-model-v1/model.onnx'; \
urllib.request.urlretrieve(u, '/app/model.onnx'); \
h = hashlib.sha256(); f = open('/app/model.onnx', 'rb'); [h.update(c) for c in iter(lambda: f.read(1 << 24), b'')]; \
assert h.hexdigest() == '993e70728e2e9e845b9d1ad19b928e7a454c3794a22d1335c7d6e75305a338c7', h.hexdigest()"
COPY vocab.json thresholds.json kinds.json kinds.py harakat.py follow.py server.py /app/
ENV PORT=8080 PYTHONUNBUFFERED=1
CMD ["python", "server.py"]

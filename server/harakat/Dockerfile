# Harakat check server for Google Cloud Run (17 Dec 2026): Quran Muaalem compressed to int8 as the main check, our own
# model (FULL fp32, owner decision 13 Dec) as the second opinion. Both are baked into the image, so a cold start never
# downloads anything; our model is checked by its SHA-256.
FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends gcc g++ && \
    pip install --no-cache-dir onnxruntime==1.29.0 numpy==2.5.3 && \
    pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install --no-cache-dir 'transformers>=4.55,<5' quran-transcript==0.11.0 diff-match-patch rich sentencepiece huggingface_hub && \
    pip install --no-cache-dir --no-deps quran-muaalem==0.4.6 && \
    apt-get purge -y gcc g++ && apt-get autoremove -y && rm -rf /var/lib/apt/lists/*
RUN python -c "import hashlib, urllib.request; \
u = 'https://github.com/brandyCO/Automater/releases/download/harakat-model-v1/model.onnx'; \
urllib.request.urlretrieve(u, '/app/model.onnx'); \
h = hashlib.sha256(); f = open('/app/model.onnx', 'rb'); [h.update(c) for c in iter(lambda: f.read(1 << 24), b'')]; \
assert h.hexdigest() == '993e70728e2e9e845b9d1ad19b928e7a454c3794a22d1335c7d6e75305a338c7', h.hexdigest()"
COPY build_mu.py /app/
RUN python build_mu.py /app/mu && rm -rf /root/.cache/huggingface
COPY vocab.json thresholds.json kinds.json kinds.py harakat.py follow.py mu.py verdict.py wordfit.py server.py /app/
ENV PORT=8080 PYTHONUNBUFFERED=1 HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
CMD ["python", "server.py"]

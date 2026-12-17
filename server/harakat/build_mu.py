# Run once when the image is built: Quran Muaalem (obadx/muaalem-model-v3_2, QML-1.0) compressed to int8 (dynamic
# quantisation of its Linear layers: ~same accuracy on Marwan's tagged clips, 0.22x real time on 4 vCPU instead of
# 0.48x) and saved whole beside its tokenizer and feature extractor, so the server starts without downloading.
import os, sys, torch
from huggingface_hub import snapshot_download
from quran_muaalem.modeling.modeling_multi_level_ctc import Wav2Vec2BertForMultilevelCTC
REPO, OUT = 'obadx/muaalem-model-v3_2', sys.argv[1] if len(sys.argv) > 1 else '/app/mu'
src = snapshot_download(REPO)
os.makedirs(OUT, exist_ok=True)
for f in os.listdir(src):
    if f.endswith(('.json', '.txt')):
        os.system(f'cp "{os.path.join(src, f)}" "{OUT}/"')
m = Wav2Vec2BertForMultilevelCTC.from_pretrained(src).eval()
q = torch.quantization.quantize_dynamic(m, {torch.nn.Linear}, dtype=torch.qint8)
torch.save(q, os.path.join(OUT, 'model_int8.pt'))
print('saved', os.path.getsize(os.path.join(OUT, 'model_int8.pt')) // 2**20, 'MB')

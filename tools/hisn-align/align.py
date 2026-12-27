# Exact word times for every adhkar recording, and each recording cut to the dhikr's own words only
# (no "adhkar al-sabah" intro before it, no talk about its virtue after it).
# Free: torchaudio (BSD) MMS_FA forced aligner, model weights by Meta MMS under CC-BY-NC 4.0 (Fastaqim is free and
# non-commercial; only the resulting times are kept, not the model) + uroman (romanizer). Input: tools/hisn-align/items.json {audio file: the Arabic words shown on screen}.
# Output: data/adhkar/align.json {file: {w:[[start,end] per shown word], cut:[from,to] in the original}} and the
# cut recordings written over the originals (originals stay in git history).
import json, os, re, subprocess, sys, math
import numpy as np, torch, torchaudio
import uroman as ur

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
items = json.load(open(R + 'tools/hisn-align/items.json', encoding='utf8'))
OUT = R + 'data/adhkar/align.json'
old = json.load(open(OUT, encoding='utf8')) if os.path.exists(OUT) else {}

bundle = torchaudio.pipelines.MMS_FA
model = bundle.get_model(with_star=True).eval()
tokenizer = bundle.get_tokenizer()
aligner = bundle.get_aligner()
DICT = bundle.get_dict(star='*')
U = ur.Uroman()
SR = bundle.sample_rate

DIAC = re.compile(r'[ً-ٰٟۖ-ۭـ]')
def norm(w):
    w = DIAC.sub('', w)
    w = re.sub(r'[^ء-ي]', '', w)
    return w
def roman(w):
    a = norm(w)
    if not a:
        return ''
    r = U.romanize_string(a).lower()
    return ''.join(c for c in r if c in DICT and c != '*')

def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', R + f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return torch.from_numpy(np.frombuffer(raw, dtype=np.float32).copy()).unsqueeze(0)

report = []
res = dict(old)
for f, ar in items.items():
    if f in old and old[f].get('v') == 2:
        continue
    if not os.path.exists(R + f):
        continue
    toks = [t for t in ar.split(' ') if t]
    rom = [roman(t) for t in toks]
    idx = [i for i, r in enumerate(rom) if r]
    if not idx:
        continue
    wav = load(f)
    dur = wav.size(1) / SR
    with torch.inference_mode():
        em, _ = model(wav)
    words = ['*'] + [rom[i] for i in idx] + ['*']
    try:
        spans = aligner(em[0], tokenizer(words))
    except Exception as e:
        report.append(f'FAIL {f}: {e}')
        continue
    fr = wav.size(1) / em.size(1) / SR
    T = [None] * len(toks)
    sc = []
    for k, i in enumerate(idx):
        sp = spans[k + 1]
        a, b = sp[0].start * fr, sp[-1].end * fr
        T[i] = [a, b]
        sc.append(sum(s.score * (s.end - s.start) for s in sp) / max(1, sum(s.end - s.start for s in sp)))
    # words with no letters (a lone comma) take a zero-length place next to their neighbour
    for i in range(len(T)):
        if T[i] is None:
            p = next((T[j] for j in range(i - 1, -1, -1) if T[j]), None) or next(T[j] for j in range(i + 1, len(T)) if T[j])
            T[i] = [p[1], p[1]]
    s0 = T[idx[0]][0]
    s1 = T[idx[-1]][1]
    avg = sum(sc) / len(sc)
    # cut only where the aligner is sure: keep a little air before the first word and after the last
    a = max(0.0, s0 - 0.18) if (s0 > 0.7 and sc[0] > 0.25) else 0.0
    b = min(dur, s1 + 0.4) if (dur - s1 > 1.0 and sc[-1] > 0.25) else dur
    if a > 0 or b < dur:
        tmp = R + f + '.cut.m4a'
        # trim inside the filter and restart the clock, otherwise the fade-out lands too early and silences the ending
        fade = f'atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.04,afade=t=out:st={max(0, b - a - 0.12):.3f}:d=0.12'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R + f, '-af', fade, '-vn', '-map', '0:a:0', '-c:a', 'aac', '-b:a', '64k', tmp], check=True)
        os.replace(tmp, R + f)
        report.append(f'CUT {f}: {dur:.1f}s -> {a:.2f}-{b:.2f} (removed {a:.1f}s before, {dur - b:.1f}s after) score {avg:.2f}')
    else:
        report.append(f'KEEP {f}: {dur:.1f}s score {avg:.2f}')
    res[f] = {'v': 2, 'w': [[round(x - a, 3), round(y - a, 3)] for x, y in T], 'cut': [round(a, 3), round(b, 3)], 'sc': round(avg, 3), 't': [norm(t) for t in toks], 'lo': [i for k, i in enumerate(idx) if sc[k] < 0.2]}

json.dump(res, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('\n'.join(report))
print(len(res), 'files aligned')

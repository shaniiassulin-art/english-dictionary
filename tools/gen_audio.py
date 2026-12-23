"""Generate the recorded English audio the app plays.

    python3 tools/gen_audio.py w   # words      -> audio/w/<fnv(english)>.mp3
    python3 tools/gen_audio.py s   # sentences  -> audio/s/<fnv(sentence)>.mp3
    python3 tools/gen_audio.py x   # every other English word form in the exam texts and example sentences
                                   # -> audio/w/<fnv(lowercase form)>.mp3, list in src/audx.json (the app plays a tapped word from it)

Only missing files are created, so re-run after adding words or sentences.
Needs: pip install kokoro-onnx soundfile; ffmpeg; and in $KOKORO_DIR the files
kokoro-v1.0.onnx and voices-v1.0.bin from
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
"""
import sys, json, os, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audio_util import fnv, spoken_word
from kokoro_onnx import Kokoro
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.environ.get('KOKORO_DIR', '/tmp/claude-0/tts')
kind = sys.argv[1]
OUT = f'{ROOT}/audio/{kind}'
os.makedirs(OUT, exist_ok=True)

jobs = {}
if kind == 'p':
    # the exam sentences used in the reviews (sPoolX, saved to src/auds_all.json) -> audio/s/<fnv(sentence)>.mp3 (Dec 16, her request: a sentence plays within a second)
    OUT = f'{ROOT}/audio/s'
    for t in json.load(open(f'{ROOT}/src/auds_all.json')): jobs[fnv(t)] = t
elif kind == 'b':
    # the sentence bank (src/sbank) -> audio/s; English sentences first, then the English of the Hebrew ones
    import glob
    OUT = f'{ROOT}/audio/s'
    B = {}
    for f in sorted(glob.glob(f'{ROOT}/src/sbank/*.json')): B.update(json.load(open(f)))
    for k in ('e', 'h'):
        for v in B.values():
            for x in v.get(k, []):
                t = x[0] if k == 'e' else x[1]; jobs[fnv(t)] = t
elif kind == 'x':
    import re
    OUT = f'{ROOT}/audio/w'
    A = json.load(open(f'{ROOT}/src/amiram.json'))
    txt = []
    def walk(o):
        if isinstance(o, str): txt.append(o)
        elif isinstance(o, list): [walk(x) for x in o]
        elif isinstance(o, dict): [walk(v) for kk, v in o.items() if kk not in ('he', 'oh', 'gl', 'hc', 'hw', 'xp', 'mf')]
    walk(A)
    W = json.load(open(f'{ROOT}/src/words.json'))
    for r in W:
        for s in (r[3] if isinstance(r[3], list) else [r[3]]): txt.append(s or '')
    for lst in json.load(open(f'{ROOT}/src/private.json'))['lists']:
        for e, _, s in lst['w']: txt.append(s or '')
    have = set(r[0] for r in W)
    from collections import Counter
    cnt = Counter()
    for t in txt:
        for m in re.findall(r"[A-Za-z]+(?:'[a-z]+)?", t):
            m = m.lower()
            if (len(m) > 1 or m in ('a', 'i')) and m not in have: cnt[m] += 1
    # then the most common English words (wordfreq top 20000) – every word of an everyday sentence (Dec 16, her request)
    try:
        from wordfreq import top_n_list
        for w in top_n_list('en', 20000):
            if w.isalpha() and w.isascii() and (len(w) > 1 or w in 'ai') and w not in have: cnt.setdefault(w, 0)
    except ImportError:
        pass
    forms = sorted(cnt)
    json.dump(forms, open(f'{ROOT}/src/audx.json', 'w'), separators=(',', ':'))
    for f in sorted(cnt, key=lambda x: -cnt[x]): jobs[fnv(f)] = f  # the most frequent forms first
else:
  for r in json.load(open(f'{ROOT}/src/words.json')):
    if kind == 'w':
        jobs[fnv(r[0])] = spoken_word(r[0])
    else:
        for s in (r[3] if isinstance(r[3], list) else [r[3]]):
            jobs[fnv(s)] = s
  # private-lesson lists (src/private.json): [english, hebrew, sentence]
  for lst in json.load(open(f'{ROOT}/src/private.json'))['lists']:
    for e, _, s in lst['w']:
        if kind == 'w':
            jobs[fnv(e)] = spoken_word(e)
        else:
            jobs[fnv(s)] = s

k = Kokoro(f'{MODEL}/kokoro-v1.0.onnx', f'{MODEL}/voices-v1.0.bin')
tmp = f'{MODEL}/tmp_{kind}_{os.getpid()}.wav'
trim = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
        'silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.15')
SH = os.environ.get('SHARD', '0/1').split('/'); SI, SN = int(SH[0]), int(SH[1])  # SHARD=i/n: every n-th job, for parallel runs
n, t = 0, time.time()
for ji, (h, text) in enumerate(jobs.items()):
    if ji % SN != SI:
        continue
    f = f'{OUT}/{h}.mp3'
    if os.path.exists(f):
        continue
    samples, sr = k.create(text, voice='af_heart', speed=0.9 if kind in ('w', 'x') else 0.95, lang='en-us')
    sf.write(tmp, samples, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', trim,
                    '-ac', '1', '-ar', '22050', '-b:a', '24k', f + '.part.mp3'], check=True)
    os.replace(f + '.part.mp3', f)
    n += 1
    if n % 100 == 0:
        print(n, len(jobs), round(time.time() - t), flush=True)
print('done', n, len(jobs), flush=True)

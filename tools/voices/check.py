#!/usr/bin/env python3
"""Checks every clip: loudness within 2 dB of the others, not silent, no long silence at either end.
  python3 tools/voices/check.py                 (needs ffmpeg, numpy)
  python3 tools/voices/check.py --asr <folder>  also what a speech recognizer hears: pip install sherpa-onnx and the folder of sherpa-onnx-whisper-small.en
                                                (github.com/k2-fsa/sherpa-onnx, release asr-models). It is unsure of words this short: listen to what it marks with ??"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
HERE = Path(__file__).resolve().parent
V = HERE.parent.parent / 'ground-assault/campaign/voice'
REC = None
if '--asr' in sys.argv:
    import sherpa_onnx
    d = sys.argv[sys.argv.index('--asr') + 1] + '/small.en-'
    REC = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d + 'encoder.int8.onnx', decoder=d + 'decoder.int8.onnx', tokens=d + 'tokens.txt', num_threads=4)


def pcm(f, *af):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, *af, '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()


L, bad = [], 0
for l in json.loads((HERE / 'lines.json').read_text()):
    f = next(V.glob(l['id'] + '.*.mp3'))
    e = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-stream_loop', '3', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    x = pcm(f)
    on = np.nonzero(np.abs(x) > .02)[0]
    L.append((l, float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), on[0] / 16000, (len(x) - on[-1]) / 16000, f))
if not L:
    sys.exit('no clips: lines.json is empty')
mid = float(np.median([a[1] for a in L]))
for l, i, a, z, f in L:
    o = []
    if abs(i - mid) > 1: o.append(f'loudness {i}, the others {mid}')  # 1 either way: no two more than 2 dB apart
    if a > .2 or z > .25: o.append(f'silence: {a:.2f} s before, {z:.2f} s after')
    bad += bool(o)
    t = ''
    if REC:
        s = REC.create_stream()
        s.accept_waveform(16000, pcm(f, '-af', 'adelay=300,apad=whole_dur=8'))
        REC.decode_stream(s)
        t = s.result.text.strip()
        n = lambda q: re.sub(r'[^a-z0-9 ]', '', q.lower()).strip()
        t = ('   ' if n(t) == n(l['words']) else '?? ') + t
    print(f"{i:6.1f} LUFS  {l['id']}", '; '.join(o), t)
print(len(L), 'clips,', bad, 'bad')
sys.exit(bool(bad))

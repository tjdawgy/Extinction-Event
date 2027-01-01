#!/usr/bin/env python3
"""Records the campaign's voices (see ground-assault/CAMPAIGN.md, "Voices").

Since v3.43 no line has a clip and lines.json is empty: the owner does not want computer-made speech. This is kept for the day
real people record lines ("file" below). --tables is still what copies player.js into both pages.

  python3 tools/voices/make.py --model <folder with kokoro-v1.0.onnx and voices-v1.0.bin>

Reads lines.json, one entry a line:
  id     the clip's name; m1-... and m2-... say whose mission it is
  who    the speaker as the subtitle shows it; "(radio)" in it gives the radio sound
  words  the subtitle, word for word
and, only where needed:
  page   "rts": spoken on the RTS page (otherwise on ground-assault's)
  cast   another voice of CAST than the speaker's name
  helmet 0 or 1, instead of the cast's
  speed  instead of the cast's
  fit    1 to 1.08: how much faster the finished clip runs, to fit its place
  say    what the model is given to read, where its reading of `words` is wrong (the clip must still say `words`)
  cut    seconds: the clip ends there, in the middle of whatever is being said
  file   a recording made by a person (path from this folder): it gets only the filters, no voice, speed or pitch

A clip's file name ends in a hash of everything that makes it, so a changed line has a new name and no phone plays an
old one. Clips that exist are left alone, those no line uses any more are deleted. At the end the tables of both pages are written."""
import argparse, hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / 'ground-assault/campaign/voice'
CHAIN = 2  # raise it when the filters below change: every clip is then made again
CAST = {  # voice, speed, pitch in semitones, helmet. The first seven were chosen by the owner by ear: don't change them
    'Crowe': ('am_fenrir', .88, -4, 1), 'Dravec': ('am_onyx', .84, -3, 1), 'Dunn': ('am_puck', 1.02, 0, 1), 'Petrov': ('am_echo', .94, -1, 1),
    'Gideon': ('am_adam', .90, 1, 0), 'Soldier': ('am_liam', 1.0, 1, 1), 'Rebel': ('bm_daniel', 1.1, -1, 0),
    'Guard': ('am_michael', .92, -1, 1), 'Woman': ('af_kore', .88, 0, 0), 'Clerk': ('bf_emma', 1.0, -1, 0), 'Old man': ('bm_lewis', .84, -2, 0),
    'Hostage taker': ('bm_fable', 1.1, 1, 0),
}
HELMET = 'highpass=f=170,lowpass=f=3900,equalizer=f=1500:t=q:w=1.1:g=4,acompressor=threshold=-20dB:ratio=4:makeup=3,aecho=0.9:0.5:9:0.22'
BARE = 'highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:makeup=2'
RADIO = 'highpass=f=400,lowpass=f=2800'
LOUD = -17.0


def run(*a):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *map(str, a)], capture_output=True, text=True)
    if p.returncode:
        sys.exit(p.stderr)
    return p.stderr


def loudness(f):  # a clip is often shorter than the measure needs: it is measured four times over
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', run('-stream_loop', 3, '-i', f, '-af', 'ebur128', '-f', 'null', '-'))[-1])


def length(f):
    import soundfile as sf
    d, sr = sf.read(f)
    return len(d) / sr


def recipe(l):
    radio = '(radio)' in l['who']
    c = CAST[l.get('cast') or l['who'].replace(' (radio)', '')]
    r = dict(chain=CHAIN, voice=c[0], speed=l.get('speed', c[1]), semi=c[2], helmet=l.get('helmet', c[3]), radio=radio,
             say=l.get('say', l['words']), fit=l.get('fit', 1), cut=l.get('cut'))
    assert 1 <= r['fit'] <= 1.08, l['id']
    if l.get('file'):
        r.update(voice=None, speed=1, semi=0, file=hashlib.sha1((HERE / l['file']).read_bytes()).hexdigest())
    return r


def make(l, r, model, out):
    import numpy as np, soundfile as sf
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        if l.get('file'):
            run('-i', HERE / l['file'], '-ac', 1, '-ar', 24000, t / 'raw.wav')
        else:
            d, sr = model().create(r['say'], voice=r['voice'], speed=r['speed'], lang='en-gb' if r['voice'][0] == 'b' else 'en-us')
            sf.write(t / 'raw.wav', d, sr)
        sr = sf.info(t / 'raw.wav').samplerate
        k = 2 ** (r['semi'] / 12)
        F = [f'asetrate={sr * k:.0f}', 'aresample=24000', f'atempo={1 / k * r["fit"]:.6f}', 'silenceremove=start_periods=1:start_threshold=-45dB']
        if r['cut']:
            F.append(f'atrim=end={r["cut"]}')
        F.append(HELMET if r['helmet'] else BARE)
        if r['radio']:
            F.append(RADIO)
        run('-i', t / 'raw.wav', '-af', ','.join(F + ['loudnorm=I=-17:TP=-2', 'aresample=24000']), '-ac', 1, t / 'a.wav')
        d, sr = sf.read(t / 'a.wav')
        on = np.nonzero(np.abs(d) > .015)[0]  # nothing silent at the end
        d = d[:min(len(d), on[-1] + int(.08 * sr))]
        if r['radio']:  # a short soft click before and after
            g = np.random.default_rng(1)
            n = int(.012 * sr)
            c = g.normal(0, 1, n) * np.exp(-np.arange(n) / (.0028 * sr)) * .09
            gap = np.zeros(int(.06 * sr))
            d = np.concatenate([c, gap, d, gap[:len(gap) // 2], c * .8])
        sf.write(t / 'b.wav', d, sr)
        # loudnorm can't measure clips this short well: set right afterwards, peaks kept under -2 dB
        gain = 0
        for _ in range(4):
            run('-i', t / 'b.wav', '-af', f'volume={gain}dB,alimiter=limit=0.794:attack=2:release=40:level=false', t / 'c.wav')
            gain += LOUD - loudness(t / 'c.wav')
        run('-i', t / 'c.wav', '-ac', 1, '-ar', 24000, '-b:a', '56k', '-map_metadata', -1, out)


def table(L):
    row = lambda l: f"{json.dumps(l['who'] + '|' + l['words'], ensure_ascii=False)}:[{json.dumps(l['f'])},{l['s']}]"
    return '{\n' + ',\n'.join(row(l) for l in L) + '}' if L else '{}'


def put(f, text):  # between the two marks
    s = f.read_text()
    a, b = '/*<voices>*/', '/*</voices>*/'
    i, j = s.index(a) + len(a), s.index(b)
    f.write_text(s[:i] + text + s[j:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', default='.')
    ap.add_argument('--tables', action='store_true', help='only write the tables of the two pages')
    a = ap.parse_args()
    L = json.loads((HERE / 'lines.json').read_text())
    keys = [(l['who'], l['words'], l.get('page')) for l in L]
    assert len(set(keys)) == len(keys) and len({l['id'] for l in L}) == len(L), 'the same line or id twice'
    K = []

    def model():
        if not K:
            from kokoro_onnx import Kokoro
            K.append(Kokoro(f'{a.model}/kokoro-v1.0.onnx', f'{a.model}/voices-v1.0.bin'))
        return K[0]
    OUT.mkdir(exist_ok=True)
    for l in L:
        r = recipe(l)
        l['f'] = f"{l['id']}.{hashlib.sha1(json.dumps(r, sort_keys=True).encode()).hexdigest()[:8]}"
        out = OUT / (l['f'] + '.mp3')
        if not out.exists():
            if a.tables:
                sys.exit(f'{out.name} is missing')
            make(l, r, model, out)
            print('made', out.name)
        l['s'] = round(length(out), 2)
    used = {l['f'] + '.mp3' for l in L}
    for f in OUT.glob('*.mp3'):
        if f.name not in used:
            f.unlink()
            print('removed', f.name)
    player = (HERE / 'player.js').read_text()
    for f, page in ((ROOT / 'ground-assault/index.html', None), (ROOT / 'src/ui/voice.js', 'rts')):
        if f.exists() and '/*<voices>*/' in f.read_text():
            put(f, '\nconst VOT=' + table([l for l in L if l.get('page') == page]) + ';\n' + player)
    for l in L:
        print(f"{l['s']:5.2f} s  {l['id']}")
    print(len(L), 'lines,', round(sum((OUT / (l['f'] + '.mp3')).stat().st_size for l in L) / 1024), 'KB')


main()

"""Hintergrundmusik und Soundeffekte für das Werbevideo – komplett selbst synthetisiert (lizenzfrei).
Aufruf: python3 scripts/make-music.py public"""
import sys, wave
import numpy as np

SR = 44100
OUT = sys.argv[1]
BPM = 118
BEAT = 60 / BPM
BARS = 22  # ~44,7 s
N = int(SR * BEAT * 4 * BARS) + SR * 2
rng = np.random.default_rng(7)

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    e = np.minimum(t / a, 1) * np.exp(-t / r)
    return e


def note(f):
    return 440 * 2 ** ((f - 69) / 12)

mix = np.zeros(N)
def add(sig, start):
    i = int(start * SR)
    j = min(N, i + len(sig))
    mix[i:j] += sig[: j - i]

# Kick
def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.002, 0.16) * 0.9
# Clap/Snare
def clap():
    n = int(0.25 * SR)
    s = rng.standard_normal(n)
    s = np.diff(np.concatenate([[0], s]))  # hell
    return s * env(n, 0.002, 0.07) * 0.25
# Hi-Hat
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    s = np.diff(np.concatenate([[0], np.diff(np.concatenate([[0], rng.standard_normal(n)]))]))
    return s * env(n, 0.001, 0.06 if open_ else 0.015) * 0.06

# Akkorde: Am – F – C – G (warm, zuversichtlich)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55, 60], [55, 59, 62]]
bass = [45, 41, 36, 43]

def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(1, 14):
        s += np.sin(2 * np.pi * f * (1 + detune) * k * t) / k
    return s * 0.5

KICK, CLAP, HAT, HATO = kick(), clap(), hat(), hat(True)
bar = BEAT * 4
for b in range(BARS):
    t0 = b * bar
    ch = prog[b % 4]
    intro = b < 2
    outro = b >= BARS - 1
    # Pad über den ganzen Takt
    n = int(bar * SR)
    pad = sum(saw(note(m), n, d) for m in ch for d in (-0.003, 0.003))
    pad *= np.minimum(np.arange(n) / (0.15 * SR), 1) * np.minimum((n - np.arange(n)) / (0.1 * SR), 1)
    add(pad * (0.05 if intro else 0.035), t0)
    # Pluck-Arpeggio in Achteln
    for i in range(8):
        m = ch[i % len(ch)] + (12 if i % 4 == 3 else 0)
        nn = int(0.22 * SR)
        add(saw(note(m + 12), nn) * env(nn, 0.002, 0.09) * 0.05, t0 + i * BEAT / 2)
    if intro:
        continue
    for q in range(4):
        add(KICK, t0 + q * BEAT)
        add(HAT, t0 + q * BEAT + BEAT / 2)
        if q in (1, 3):
            add(CLAP, t0 + q * BEAT)
        # Sub-Bass auf jedem Achtel-Offbeat
        nn = int(BEAT / 2 * SR * 0.9)
        tt = np.arange(nn) / SR
        add(np.sin(2 * np.pi * note(bass[b % 4]) * tt) * env(nn, 0.004, 0.18) * 0.35, t0 + q * BEAT + BEAT / 2)
    if b % 4 == 3:
        add(HATO, t0 + 3.5 * BEAT)

# Weiches Ende
fade = int(2.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
# Sanfter Glanz: einfache Sättigung + Normalisierung
mix = np.tanh(mix * 1.4)
mix /= np.max(np.abs(mix)) * 1.12

def write(name, sig):
    sig = np.clip(sig, -1, 1)
    st = np.stack([sig, sig], axis=1)
    with wave.open(f"{OUT}/{name}", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

write("music.wav", mix)

# Whoosh: Rauschen mit Lautstärke- und Klangbogen
n = int(0.9 * SR); t = np.arange(n) / SR
noise = rng.standard_normal(n)
shape = np.sin(np.pi * t / t[-1]) ** 2
# Klangfarbe: gleitender Mittelwert unterschiedlicher Länge (dunkel → hell → dunkel)
out = np.zeros(n)
for k, w in ((40, 1.0), (12, 0.6), (4, 0.35)):
    out += np.convolve(noise, np.ones(k) / k, mode="same") * w * np.sin(np.pi * np.clip(t / t[-1] * 1.2 - (0.1 if k < 20 else 0), 0, 1))
write("sfx/whoosh.wav", out / np.max(np.abs(out)) * 0.5 * shape)
# Klick
n = int(0.04 * SR)
click = rng.standard_normal(n) * env(n, 0.0005, 0.004) + np.sin(2 * np.pi * 2200 * np.arange(n) / SR) * env(n, 0.0005, 0.006)
write("sfx/click.wav", click / np.max(np.abs(click)) * 0.35)
# Pop / Ding für Untertitel-Highlights und Abschluss
n = int(0.6 * SR); tt = np.arange(n) / SR
ding = (np.sin(2 * np.pi * 1318.5 * tt) + 0.5 * np.sin(2 * np.pi * 2637 * tt)) * env(n, 0.002, 0.25)
write("sfx/ding.wav", ding / np.max(np.abs(ding)) * 0.3)
print("ok", len(mix) / SR, "s")

"""Harte Effekt-Geräusche für das Hype-Video (lizenzfrei, synthetisiert).
Aufruf: python3 scripts/make-sfx.py public/sfx"""
import sys, wave
import numpy as np

SR = 44100
OUT = sys.argv[1]
rng = np.random.default_rng(3)

def write(name, sig):
    sig = np.clip(sig / (np.max(np.abs(sig)) + 1e-9) * 0.9, -1, 1)
    st = np.stack([sig, sig], axis=1)
    with wave.open(f"{OUT}/{name}", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def smooth(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")

# Impact: tiefer Schlag mit Tonhöhen-Abfall + kurzer Knall
n = int(1.1 * SR); t = np.arange(n) / SR
f = 38 + 110 * np.exp(-t * 18)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
crack = smooth(rng.standard_normal(n), 3) * np.exp(-t * 40) * 0.6
sub = np.sin(2 * np.pi * 42 * t) * np.exp(-t * 2.2) * 0.5
write("impact.wav", np.tanh((boom + crack + sub) * 1.8))

# Riser: ansteigendes Rauschen + steigender Ton (1,2 s)
n = int(1.2 * SR); t = np.arange(n) / SR
env = (t / t[-1]) ** 2.2
noise = rng.standard_normal(n)
bright = noise - smooth(noise, 30)
tone = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (t / t[-1]) ** 2) / SR) * 0.35
write("riser.wav", (bright * 0.6 + tone) * env)

# Swish: kurzer heller Luftzug (0,35 s)
n = int(0.35 * SR); t = np.arange(n) / SR
sw = rng.standard_normal(n)
sw = sw - smooth(sw, 8)
write("swish.wav", sw * np.sin(np.pi * t / t[-1]) ** 3)

# Tick: digitales Klicken beim Hochzählen
n = int(0.03 * SR); t = np.arange(n) / SR
write("tick.wav", np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 300))
print("ok")

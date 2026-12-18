"""Frame-pinned sound track for the TasterHook (10 s): every effect is synthesised (no third-party audio),
pinned to a frame of src/taster.ts, ~3 per second, plus a quiet plucked-string music bed.
  python tools/make_taster_sfx.py   -> public/taster_sfx.wav
"""
import os, wave
import numpy as np

SR, FPS, DUR = 44100, 30, 10.0
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros(N)


def at(frame, sig, gain=1.0):
    i = int(frame / FPS * SR)
    j = min(N, i + len(sig))
    mix[i:j] += gain * sig[: j - i]


def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def tone(freq, sec, d=0.2, a=0.002):
    n = int(sec * SR); t = np.arange(n) / SR
    f = np.atleast_1d(freq)
    return sum(np.sin(2 * np.pi * fi * t) for fi in f) / len(f) * env(n, a, d)


def chomp():   # wet crunchy bite
    x = lowpass(noise(0.09), 6) * env(int(0.09 * SR), 0.001, 0.025)
    return x + 0.5 * tone(180, 0.09, 0.03)


def gulp():    # pitch drop "glk"
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 420 * np.exp(-t * 9) + 90
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.005, 0.07)


def choke():   # rasp
    x = noise(0.5); x = x - lowpass(x, 30)
    n = len(x); t = np.arange(n) / SR
    return x * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * env(n, 0.03, 0.25) * 0.6


def crash():   # porcelain smash: bright noise + inharmonic pings
    x = noise(0.6); x = x - lowpass(x, 4)
    pings = sum(tone(f, 0.6, 0.12 + 0.05 * k) for k, f in enumerate([2350, 3170, 4410, 5230]))
    return x * env(len(x), 0.001, 0.09) + 0.6 * pings[: len(x)]


def thud():
    return tone([60, 90], 0.4, 0.12) + 0.4 * lowpass(noise(0.4), 40) * env(int(0.4 * SR), 0.001, 0.05)


def tada():    # bright major arpeggio ding
    out = np.zeros(int(0.9 * SR))
    for k, f in enumerate([784, 988, 1175, 1568]):
        s = tone([f, f * 2.01], 0.9 - k * 0.05, 0.35)
        i = int(k * 0.045 * SR); out[i:i + len(s)] += s[: len(out) - i]
    return out


def whoosh(sec=0.7):
    x = noise(sec); n = len(x); t = np.arange(n) / SR
    shape = np.sin(np.pi * t / sec) ** 2
    lp = lowpass(x, 12) - lowpass(x, 90)
    return lp * shape * 1.6


def gasp():
    x = noise(0.35); x = lowpass(x, 3) - lowpass(x, 25)
    return x * env(len(x), 0.04, 0.12) * 0.8


def clink():   # glass vial bounce
    return tone([2900, 4100, 6200], 0.3, 0.06)


def clang():   # two spear shafts / steel: inharmonic partials, long ring
    return tone([523, 1371, 2489, 3311, 4870], 1.4, 0.45) * 1.2 + 0.5 * noise(1.4)[: int(1.4 * SR)] * env(int(1.4 * SR), 0.001, 0.02)


def sting():   # low dramatic hit (villain reveal)
    n = int(1.6 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t) for f in [55, 82.4, 110, 164.8]) / 4
    return np.tanh(2.2 * x) * env(n, 0.005, 0.6)


def tick():    # caption pop
    return tone(1800, 0.04, 0.01) * 0.5


def pluck(freq, sec=0.9):   # Karplus-Strong string (guzheng-like)
    n = int(sec * SR); p = int(SR / freq)
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out


# ---- effects pinned to frames (see B in src/taster.ts)
for f in range(0, 38, 6):
    at(f, chomp(), 0.55)                    # chewing on the chew-face swaps
for f in range(262, 300, 6):
    at(f, chomp(), 0.45)
at(38, gulp(), 0.9)
at(46, gasp(), 0.7); at(48, choke(), 0.55)
at(57, crash(), 0.9); at(58, thud(), 0.7)
at(53, gasp(), 0.35)                        # guards gasp (chain reaction)
at(55, thud(), 0.3)                         # the emperor stands up
at(93, tada(), 0.55)
at(100, tick(), 1.0)
at(124, whoosh(0.9), 0.45)                  # dolly to the advisor
at(168, gasp(), 0.6)
for k, f in enumerate([186, 193, 198]):
    at(f, clink(), 0.6 / (k + 1))           # vial bounces
at(202, whoosh(0.35), 0.5)                  # spears swing
at(211, clang(), 0.75)
at(229, sting(), 0.85)                      # "ADVISOR"
for f in [0, 9, 18, 47, 58, 142, 152, 214, 224, 264, 274]:
    at(f, tick(), 0.6)

# ---- music bed: plucked pentatonic loop, ~20 LU under the effects, tense after the twist
notes = [293.7, 349.2, 392.0, 440.0, 523.3, 440.0, 392.0, 349.2]
bed = np.zeros(N)
for k in range(int(DUR * 4)):
    f0 = k * SR // 4
    fr = notes[k % len(notes)] * (0.94 if k * 0.25 > 4.1 else 1.0)  # drops a little darker after "WHO"
    s = pluck(fr, 0.6)
    j = min(N, f0 + len(s)); bed[f0:j] += s[: j - f0] * (0.9 if k % 2 == 0 else 0.6)
for k in range(0, int(DUR), 1):              # soft frame drum on the beat
    s = tone([70, 105], 0.3, 0.08); i = k * SR; j = min(N, i + len(s)); bed[i:j] += 0.7 * s[: j - i]
bed[int(7.0 * SR):int(7.25 * SR)] *= np.linspace(1, 0.4, int(0.25 * SR))   # duck under the clang
bed[int(7.25 * SR):] *= 0.4
mix += 0.12 * bed / (np.abs(bed).max() + 1e-9)

mix = np.tanh(1.3 * mix) / np.tanh(1.3)
mix *= 0.89 / (np.abs(mix).max() + 1e-9)
fade = int(0.08 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "taster_sfx.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("wrote", os.path.normpath(out))

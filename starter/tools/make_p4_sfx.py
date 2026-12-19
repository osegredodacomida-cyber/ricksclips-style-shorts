"""Frame-pinned sound track for PART 2 (12.1 s): every effect is synthesised (no third-party audio),
pinned to a frame of src/hook5/direction5.ts, ~3 per second, plus a quiet plucked-string music bed.
  python tools/make_p2_sfx.py   -> public/p2_sfx.wav
"""
import os, wave
import numpy as np

SR, FPS, DUR = 44100, 30, 10.6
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



def slurp():   # spoon sip: short filtered noise with a rising pitch
    n = int(0.16 * SR); t = np.arange(n) / SR
    x = lowpass(noise(0.16), 4) - lowpass(noise(0.16), 40)
    return (0.6 * x + 0.4 * np.sin(2 * np.pi * np.cumsum(600 + 900 * t / 0.16) / SR)) * env(n, 0.01, 0.06)


def body_fall():   # heavy robe + body hitting the throne
    x = 1.2 * thud(); n = int(0.3 * SR)
    x[:n] += 0.5 * lowpass(noise(0.3), 8)[:n] * env(n, 0.002, 0.06)
    return x


def cup_hit():   # gold cup on stone: metallic ping + knock
    x = tone([1240, 2210, 3480], 0.7, 0.18); k = tone(160, 0.1, 0.03)
    x[:len(k)] += 0.4 * k
    return x



def load(name):
    w = wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "sfx_src", name))
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768


def swish():   # cloth grab: short band-passed noise, fast attack
    x = noise(0.22); x = lowpass(x, 4) - lowpass(x, 30)
    return x * env(len(x), 0.01, 0.06) * 1.2


def ting():    # small bright metal ting (gold spoon raised like a badge)
    return tone([2600, 3900, 5200], 0.5, 0.12)

# ---- frame-pinned effects (word clock in src/hook5/p4_words.json)
def murmur(sec):   # a feast crowd: low band noise with slow, uneven swells
    x = noise(sec); x = lowpass(x, 6) - lowpass(x, 40)
    n = len(x); t = np.arange(n) / SR
    return x * (0.6 + 0.25 * np.sin(2 * np.pi * 0.7 * t) + 0.15 * np.sin(2 * np.pi * 1.9 * t + 1))


def crunch():   # bread tear / bite
    x = noise(0.14); x = x - lowpass(x, 6)
    return x * env(len(x), 0.002, 0.05) * 0.9


def squish():   # picking a mushroom
    n = int(0.12 * SR)
    return np.sin(2 * np.pi * np.cumsum(np.linspace(500, 220, n)) / SR) * env(n, 0.003, 0.05) * 0.6


def ding():   # the "Fine." bell, the same every time (running gag)
    return tone([1568, 2350, 3136], 0.9, 0.3)


at(4, whoosh(1.2), 0.32)                     # tilt down from the moon
at(42, clink(), 0.35); at(46, clink(), 0.25)  # toasts ("huge feast")
at(84, slurp(), 0.55)                        # sips the wine
at(102, gulp(), 0.55)
at(144, crunch(), 0.55); at(152, chomp(), 0.4); at(160, chomp(), 0.35)
at(165, gulp(), 0.5)
at(252, squish(), 0.5); at(266, chomp(), 0.4); at(274, chomp(), 0.35)
at(280, gulp(), 0.5)
for fine in (111, 174, 289):
    at(fine + 1, ding(), 0.42); at(fine, tick(), 0.3)

# ---- bed: night feast — crowd murmur + a slow lyre (pluck) in a minor key, everything dips while he tastes
t = np.arange(N) / SR
bed = 0.55 * murmur(DUR)[:N]
notes = [220.0, 261.6, 329.6, 293.7, 261.6, 246.9]
for k in range(int(DUR * 2.5)):
    f0 = int(k * SR / 2.5)
    s_ = pluck(notes[k % len(notes)], 0.8)
    j = min(N, f0 + len(s_)); bed[f0:j] += 0.9 * s_[: j - f0]
duck = np.ones(N)
for a, b in ((80, 111), (140, 174), (250, 289)):   # the room holds its breath
    i0, i1 = int(a / FPS * SR), int(b / FPS * SR)
    duck[i0:i1] = np.minimum(duck[i0:i1], 0.45)
duck = np.convolve(duck, np.ones(2000) / 2000, mode="same")
bed *= duck
fade = int(0.3 * SR); bed[:fade] *= np.linspace(0, 1, fade)
mix += 0.12 * bed / (np.abs(bed).max() + 1e-9)

mix = np.tanh(1.3 * mix) / np.tanh(1.3)
mix *= 0.8 / (np.abs(mix).max() + 1e-9)
fade = int(0.08 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "p4_sfx.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("wrote", os.path.normpath(out))

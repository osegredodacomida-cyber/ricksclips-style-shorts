"""Frame-pinned sound track for PART 7 (17.95 s): every effect is synthesised (no third-party audio),
pinned to a frame of src/hook5/direction5.ts, ~3 per second, plus a quiet plucked-string music bed.
  python tools/make_p7_sfx.py   -> public/p7_sfx.wav
"""
import os, wave
import numpy as np

SR, FPS, DUR = 44100, 30, 17.95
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

# ---- frame-pinned effects (word clock in src/hook5/p7_words.json; FB0=29, FB1=160)
def step():
    return lowpass(noise(0.05), 14) * env(int(0.05 * SR), 0.002, 0.015) * 5


def boing(f0=200, f1=520, sec=0.3):
    n = int(sec * SR); t = np.arange(n) / SR
    fr = np.linspace(f0, f1, n) * (1 + 0.06 * np.sin(2 * np.pi * 16 * t))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(n, 0.004, sec * 0.4)


def shimmer(sec=1.0):   # flashback harp gliss
    out = np.zeros(int(sec * SR))
    for k, f in enumerate([523, 659, 784, 988, 1175, 1568]):
        s = tone([f, f * 2.003], sec - k * 0.08, 0.4); i = int(k * 0.06 * SR); out[i:i + len(s)] += s[: len(out) - i]
    return out


def plip():    # a drop
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(900 + 1400 * t / 0.12) / SR) * env(n, 0.002, 0.03)


def tut():     # tongue click "tsk"
    x = noise(0.03); x = x - lowpass(x, 3)
    return x * env(len(x), 0.0005, 0.006) * 1.4


at(2, ting(), 0.25)                                   # "Here's the trick": finger up
at(22, whoosh(0.5), 0.35); at(26, shimmer(1.1), 0.3)  # into the flashback
at(35, boing(300, 700, 0.25), 0.4); at(36, sting(), 0.22)   # the skull pops
for k in range(4): at(44 + 26 * k, plip(), 0.25)      # green drips
at(77, ting(), 0.25)                                  # "big mushroom"
at(139, tut(), 0.6); at(145, tut(), 0.6); at(151, tut(), 0.5)   # tut-tut-tut
at(156, chomp(), 0.4)                                 # he eats a small one
at(156, whoosh(0.5), 0.35); at(158, shimmer(0.9)[::-1].copy(), 0.25)   # back to now
at(186, ting(), 0.25)                                 # the feather up
at(210, clink(), 0.3)                                 # the vial comes out
at(222, plip(), 0.35); at(232, plip(), 0.3)          # dipped
at(230, boing(300, 700, 0.25), 0.35); at(231, sting(), 0.25)   # the skull
at(250, plip(), 0.25); at(259, plip(), 0.2)
at(264, swish(), 0.35); at(286, swish(), 0.35); at(324, swish(), 0.35)   # whips to each of the three
at(330, tada()[: int(0.4 * SR)], 0.12)               # her giggle sparkle
at(339, sting(), 0.3)                                 # "all in on it"
at(410, swish(), 0.25); at(445, swish(), 0.3)        # takes one, sets it down
at(466, ting(), 0.2)
at(484, body_fall(), 0.6); at(486, cup_hit(), 0.25)  # face-first onto the table
at(488, sting(), 0.45)
at(498, clink(), 0.35); at(500, clink(), 0.3)        # the toast

# ---- bed: the tense drone, a music box under the flashback, a final low resolve
t = np.arange(N) / SR
bed = np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 58.3 * t) + 0.25 * np.sin(2 * np.pi * 110 * t)
fb = (t > 29 / 30) & (t < 163 / 30)
bed *= np.where(fb, 0.15, 0.5)
mix += 0.09 * bed / (np.abs(bed).max() + 1e-9)
for k, (fq, tt) in enumerate([(784, 1.1), (659, 1.6), (587, 2.1), (523, 2.6), (659, 3.1), (784, 3.6), (880, 4.1), (784, 4.6)]):
    at(int(tt * FPS), pluck(fq, 0.8), 0.16)
for k, fq in enumerate([220, 196, 165, 147]):        # the ending: a descending sly line, then the low hit
    at(375 + 26 * k, pluck(fq, 1.0), 0.18)
at(492, pluck(110, 1.6), 0.25); at(492, pluck(82.4, 1.6), 0.2)

mix = np.tanh(1.3 * mix) / np.tanh(1.3)
mix *= 0.8 / (np.abs(mix).max() + 1e-9)
fade = int(0.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "p7_sfx.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("wrote", os.path.normpath(out))

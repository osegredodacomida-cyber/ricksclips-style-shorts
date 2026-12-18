# Demo: "The Taster" hook (10 s, 480x854, 30 fps)

`taster_hook_480p.mp4` was made with this skill (Remotion + three.js, everything in code) as a hook with more pull than the starter hook.

| Time | What you see | Caption (word-by-word, on the beat) |
|---|---|---|
| 0.0-1.5 s | f0 already mid-action: the taster gulps soup in front of the emperor | HE TASTED THE KING'S **POISON** (f18) |
| 1.5-2.9 s | gulp, X eyes, hands to the throat, the bowl smashes, green puddle; guards +6 f, emperor stands +9 f; the advisor SMILES (the clue) | ...AND STARTED **CHOKING** |
| 2.9-4.1 s | he snaps back up, grins at the lens, victory dance; the emperor fumes | JUST **KIDDING!** |
| 4.1-7.0 s | he points; the camera dollies to the advisor: shock, steps back, the vial falls out of his sleeve | BUT HE SAW WHO **DID IT** |
| 7.0-8.7 s | spears cross in front of him (clang + one white frame); the emperor points | THE KING'S OWN **ADVISOR** |
| 8.7-10 s | wide shot of the court; the taster goes back to chewing (loops to f0) | WHAT HE DID **NEXT...** |

Why it hooks better than the starter: the stakes are on screen at 0.6 s (POISON), a fake death at 1.5 s, a twist at 3 s,
the clue is seen before it is explained, a villain reveal and an open-loop ending. Something new every ~0.5 s.

Reproduce (from `starter/`):
```
python tools/make_taster_sfx.py                       # frame-pinned synthesised sound effects + music bed
npx tsx checks/collisions_taster.ts                   # NO COLLISIONS in 300 frames
npx remotion render src/index.ts TasterHook out/taster_540.mp4 --scale=0.5
ffmpeg -i out/taster_540.mp4 -vf scale=480:854:flags=lanczos -c:v libx264 -crf 18 -c:a aac demo.mp4
```
Font: Bangers (SIL OFL, `starter/public/Bangers-OFL.txt`). There is no voiceover: the captions carry the hook; add your own narration later.

## hook5_taster_480p.mp4 (5 s hook, same length as the reference hook)

"He tasted every dish before the emperor... and the emperor still died."
One continuous camera (no cuts): punch on "every dish", drone flight to a symmetric emperor-and-guards frame,
push-in while he drinks, punch on "died.", then a backward fly-back down the hall that follows the flying cup
to the taster's sly smile at the lens. Composition `Hook5` (`starter/src/hook5/`), sound from
`starter/tools/make_hook5_sfx.py` (all synthesised), voice: free TTS (en-US-GuyNeural), trimmed and timed.

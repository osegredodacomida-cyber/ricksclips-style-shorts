// The taster hook: 3D scene + word-by-word captions pinned to the beats + the frame-pinned sound track.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadFont } from "@remotion/fonts";
import { B, cameraAt, direct, makeWorld } from "./taster";

// Bangers (SIL OFL, public/Bangers-OFL.txt), served locally so the render needs no network
const fontFamily = "Bangers";
loadFont({ family: fontFamily, url: staticFile("Bangers-Regular.ttf") });

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { scene, camera, gl } = useThree();
  const W = useMemo(makeWorld, []);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = W.hall.scene.background; scene.fog = W.hall.scene.fog;
  if (!scene.children.includes(W.hall.scene)) scene.add(W.hall.scene);
  const cam = camera as THREE.PerspectiveCamera;
  cameraAt(f, cam);
  direct(f, W, cam);
  return null;
};

// Captions: every word appears ON its beat (pop 1 f, settle 5 f). One line on screen at a time.
type Word = { f: number; w: string; c?: string; big?: boolean };
const LINES: { from: number; to: number; words: Word[] }[] = [
  { from: 0, to: B.SICK, words: [{ f: 0, w: "HE TASTED" }, { f: 9, w: "THE KING'S" }, { f: 18, w: "POISON", c: "#8dff5a", big: true }] },
  { from: B.SICK, to: B.POP, words: [{ f: B.SICK + 1, w: "...AND STARTED" }, { f: B.CRASH, w: "CHOKING", c: "#ff5a4a", big: true }] },
  { from: B.POP, to: B.POINT, words: [{ f: B.TADA, w: "JUST" }, { f: B.TADA + 7, w: "KIDDING!", c: "#ffd23a", big: true }] },
  { from: B.POINT, to: B.SPEARS + 6, words: [{ f: B.POINT + 4, w: "BUT HE SAW" }, { f: 142, w: "WHO" }, { f: 152, w: "DID IT", c: "#ffd23a", big: true }] },
  { from: B.SPEARS + 6, to: B.RECHEW, words: [{ f: B.CLANG, w: "THE KING'S" }, { f: B.CLANG + 10, w: "OWN" }, { f: B.CLANG + 19, w: "ADVISOR", c: "#ff5a4a", big: true }] },
  { from: B.RECHEW, to: 301, words: [{ f: B.RECHEW + 2, w: "WHAT HE DID" }, { f: B.RECHEW + 12, w: "NEXT...", c: "#8dff5a", big: true }] },
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => f >= l.from && f < l.to);
  if (!line) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1290 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "0 34px", width: 960 }}>
        {line.words.filter((w) => f >= w.f).map((w) => {
          const t = f - w.f;
          const s = t === 0 ? 1.15 : interpolate(t, [1, 6], [1.07, 1], { extrapolateRight: "clamp" });
          return (
            <span key={w.w} style={{
              fontFamily, fontSize: w.big ? 168 : 118, lineHeight: 1.0, color: w.c ?? "#ffffff", letterSpacing: 2,
              transform: `scale(${s}) rotate(${w.big ? -3 : 0}deg)`, display: "inline-block",
              WebkitTextStroke: "14px #1c0f18", paintOrder: "stroke fill",
              textShadow: "0 10px 0 #1c0f18, 0 14px 24px rgba(0,0,0,0.55)",
            }}>{w.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// noCaptions: render the picture alone, so smooth_camera.py measures the camera, not the popping words
export const TasterShot: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => {
  const f = useCurrentFrame();
  // one white flash frame at the climax (one per video), the clang
  const flash = f === 211 ? 0.55 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "saturate(1.28) contrast(1.1) brightness(1.03)" }}>
        <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 42, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <Scene />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 55%, rgba(20,8,16,0.42) 100%)" }} />
      <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash})` }} />
      {!noCaptions && <Captions />}
      <Audio src={staticFile("taster_sfx.wav")} />
    </AbsoluteFill>
  );
};

// 5 s hook: scene + reference-style captions (1-2 words, white, black outline, ~70 % height, hard swap per word)
// + the narration (voice on frame 0) + frame-pinned sound.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadFont } from "@remotion/fonts";
import { cameraAt, direct, makeWorld, W } from "./direction5";

// Montserrat (SIL OFL, public/Montserrat-OFL.txt), served locally
const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("Montserrat.ttf"), weight: "100 900" });

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { scene, camera, gl } = useThree();
  const Wd = useMemo(makeWorld, []);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = Wd.room.scene.background; scene.fog = Wd.room.scene.fog;
  if (!scene.children.includes(Wd.room.scene)) scene.add(Wd.room.scene);
  const cam = camera as THREE.PerspectiveCamera;
  cameraAt(f, cam);
  direct(f, Wd, cam);
  return null;
};

// caption = what is being said right now (the reference shows 1-2 words and swaps on each word)
const CAPS: { f: number; w: string; c?: string }[] = [
  { f: W.he, w: "He" }, { f: W.tasted, w: "tasted" }, { f: W.every, w: "every dish" }, { f: W.before, w: "before" },
  { f: W.the, w: "the emperor", c: "#ffd23a" }, { f: W.and, w: "and" }, { f: W.the2, w: "the emperor", c: "#ffd23a" },
  { f: W.still, w: "still" }, { f: W.died, w: "died.", c: "#ff4a3d" },
];

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cur = [...CAPS].reverse().find((c) => f >= c.f);
  if (!cur || f >= W.diedEnd + 20) return null; // the smirk lands on a clean frame
  const big = cur.w === "died.";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1290 }}>
      <span style={{
        fontFamily, fontWeight: 900, fontSize: big ? 118 : 92, lineHeight: 1, color: cur.c ?? "#ffffff", letterSpacing: -1,
        WebkitTextStroke: "11px #121016", paintOrder: "stroke fill", textShadow: "0 6px 0 #121016, 0 10px 18px rgba(0,0,0,0.45)",
      }}>{cur.w}</span>
    </AbsoluteFill>
  );
};

export const Hook5: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <AbsoluteFill style={{ filter: "saturate(1.12) contrast(1.05) brightness(1.02)" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(30,15,30,0.28) 100%)" }} />
    {!noCaptions && <Captions />}
    <Audio src={staticFile("hook5_vo.wav")} />
    <Audio src={staticFile("hook5_sfx.wav")} />
  </AbsoluteFill>
);

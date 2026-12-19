// PART 3 (~17.1-23.6 s of the video): scene + captions in the same style as the hook + narration and sound
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadFont } from "@remotion/fonts";
import { cameraAt3, direct3, makeWorld3, CAPS3, W3 } from "./direction_p3";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("Montserrat.ttf"), weight: "100 900" });

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const { scene, camera, gl } = useThree();
  const Wd = useMemo(makeWorld3, []);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = Wd.room.scene.background; scene.fog = Wd.room.scene.fog;
  if (!scene.children.includes(Wd.room.scene)) scene.add(Wd.room.scene);
  const cam = camera as THREE.PerspectiveCamera;
  cameraAt3(f, cam);
  direct3(f, Wd, cam);
  return null;
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cur = [...CAPS3].reverse().find((c) => f >= c.f);
  if (!cur || f >= W3.end + 12) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1290 }}>
      <span style={{
        fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1, color: cur.c ?? "#ffffff", letterSpacing: -1,
        WebkitTextStroke: "11px #121016", paintOrder: "stroke fill", textShadow: "0 6px 0 #121016, 0 10px 18px rgba(0,0,0,0.45)",
      }}>{cur.w}</span>
    </AbsoluteFill>
  );
};

export const Part3: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <AbsoluteFill style={{ filter: "saturate(1.12) contrast(1.05) brightness(1.02)" }}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(30,15,30,0.28) 100%)" }} />
    {!noCaptions && <Captions />}
    <Audio src={staticFile("p3_vo.wav")} />
    <Audio src={staticFile("p3_sfx.wav")} />
  </AbsoluteFill>
);

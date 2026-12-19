// PART 7 (~51-69 s of the video): the reveal. Now -> 5-frame dissolve -> a warm faded flashback -> 5-frame dissolve -> now.
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { loadFont } from "@remotion/fonts";
import { cameraAt7, cameraAtFB, direct7, directFB, makeWorld7, makeWorldFB, CAPS7, W7, FB0, FB1, XF } from "./direction_p7";

const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("Montserrat.ttf"), weight: "100 900" });

const SceneNow: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame() + from;
  const { scene, camera, gl } = useThree();
  const Wd = useMemo(makeWorld7, []);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = Wd.room.scene.background; scene.fog = Wd.room.scene.fog;
  if (!scene.children.includes(Wd.room.scene)) scene.add(Wd.room.scene);
  const cam = camera as THREE.PerspectiveCamera;
  cameraAt7(f, cam);
  direct7(f, Wd, cam);
  return null;
};
const SceneFB: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame() + from;
  const { scene, camera, gl } = useThree();
  const Wd = useMemo(makeWorldFB, []);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.background = Wd.room.scene.background; scene.fog = Wd.room.scene.fog;
  if (!scene.children.includes(Wd.room.scene)) scene.add(Wd.room.scene);
  const cam = camera as THREE.PerspectiveCamera;
  cameraAtFB(f, cam);
  directFB(f, Wd, cam);
  return null;
};

const Canvas: React.FC<{ children: React.ReactNode; look: string }> = ({ children, look }) => (
  <AbsoluteFill style={{ filter: look }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40, near: 0.05, far: 100 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);
const NOW = "saturate(1.12) contrast(1.05) brightness(1.02)";
const PAST = "sepia(0.55) saturate(0.85) contrast(1.06) brightness(1.04)";

/** a layer that fades in over its first XF frames */
const FadeIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: interpolate(f, [0, XF], [0, 1], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill>;
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const cur = [...CAPS7].reverse().find((c) => f >= c.f);
  if (!cur || f >= W7.one + 24) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1290 }}>
      <span style={{
        fontFamily, fontWeight: 900, fontSize: 92, lineHeight: 1, color: cur.c ?? "#ffffff", letterSpacing: -1,
        WebkitTextStroke: "11px #121016", paintOrder: "stroke fill", textShadow: "0 6px 0 #121016, 0 10px 18px rgba(0,0,0,0.45)",
      }}>{cur.w}</span>
    </AbsoluteFill>
  );
};

export const Part7: React.FC<{ noCaptions?: boolean }> = ({ noCaptions }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence from={0} durationInFrames={FB0 + XF}><Canvas look={NOW}><SceneNow from={0} /></Canvas></Sequence>
    <Sequence from={FB0} durationInFrames={FB1 + XF - FB0}>
      <FadeIn>
        <Canvas look={PAST}><SceneFB from={FB0} /></Canvas>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 48%, rgba(60,35,10,0.5) 100%)" }} />
      </FadeIn>
    </Sequence>
    <Sequence from={FB1}><FadeIn><Canvas look={NOW}><SceneNow from={FB1} /></Canvas></FadeIn></Sequence>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(30,15,30,0.28) 100%)" }} />
    {!noCaptions && <Captions />}
    <Audio src={staticFile("p7_vo.wav")} />
    <Audio src={staticFile("p7_sfx.wav")} />
  </AbsoluteFill>
);

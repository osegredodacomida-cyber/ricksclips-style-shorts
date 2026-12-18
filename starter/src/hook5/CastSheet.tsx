// one still with the new cast side by side, for approval
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { makeCast } from "./cast5";
import type { Face } from "../puppet";

const Scene: React.FC<{ faces: Face[] }> = ({ faces }) => {
  const { scene, camera, gl } = useThree();
  const C = useMemo(() => {
    const s = new THREE.Scene();
    s.add(new THREE.HemisphereLight("#fff4e6", "#8a74b0", 1.4));
    const d = new THREE.DirectionalLight("#fff1dc", 2.2); d.position.set(3, 8, 6); d.castShadow = true; s.add(d);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ color: "#d9c9ae" })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    const cast = makeCast();
    const list = [cast.taster, cast.emperor, cast.guard, cast.doctor];
    list.forEach((b, i) => { b.group.position.set(-1.65 + i * 1.1, 0, 0); s.add(b.group); });
    return { s, list };
  }, []);
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; gl.shadowMap.enabled = true;
  scene.background = new THREE.Color("#bcd6e8");
  if (!scene.children.includes(C.s)) scene.add(C.s);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(0, 1.15, 5.4); cam.lookAt(0, 1.0, 0); cam.fov = 30; cam.updateProjectionMatrix();
  C.list.forEach((b, i) => { b.setFace(faces[i]); b.update(cam, { armL: [-0.25, -0.2], armR: [0.25, 0.2] }); });
  return null;
};

export const CastSheet: React.FC<{ faces?: Face[] }> = ({ faces = ["smirk", "smug", "shock", "grin"] }) => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} shadows camera={{ fov: 30 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Scene faces={faces} />
    </ThreeCanvas>
  </AbsoluteFill>
);

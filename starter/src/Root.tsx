import React from "react";
import { Composition } from "remotion";
import { Shot } from "./Shot";
import { TasterShot } from "./TasterShot";
import { Hook5 } from "./hook5/Hook5";

export const Root: React.FC = () => (
  <>
    <Composition id="Hook" component={Shot} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="TasterHook" component={TasterShot} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="Hook5" component={Hook5} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
);

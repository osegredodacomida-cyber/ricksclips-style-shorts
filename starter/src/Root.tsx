import React from "react";
import { Composition } from "remotion";
import { Shot } from "./Shot";
import { TasterShot } from "./TasterShot";
import { Hook5 } from "./hook5/Hook5";
import { CastSheet } from "./hook5/CastSheet";
import { Part2 } from "./hook5/Part2";
import { Part3 } from "./hook5/Part3";
import { DURATION3 } from "./hook5/direction_p3";
import { Part4 } from "./hook5/Part4";
import { DURATION4 } from "./hook5/direction_p4";
import { Part5 } from "./hook5/Part5";
import { DURATION5 } from "./hook5/direction_p5";
import { Part6 } from "./hook5/Part6";
import { Part7 } from "./hook5/Part7";
import { DURATION7 } from "./hook5/direction_p7";
import { DURATION6 } from "./hook5/direction_p6";

export const Root: React.FC = () => (
  <>
    <Composition id="Hook" component={Shot} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="TasterHook" component={TasterShot} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="Hook5" component={Hook5} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Part2" component={Part2} durationInFrames={363} fps={30} width={1080} height={1920} />
    <Composition id="Part3" component={Part3} durationInFrames={DURATION3} fps={30} width={1080} height={1920} />
    <Composition id="Part4" component={Part4} durationInFrames={DURATION4} fps={30} width={1080} height={1920} />
    <Composition id="Part5" component={Part5} durationInFrames={DURATION5} fps={30} width={1080} height={1920} />
    <Composition id="Part6" component={Part6} durationInFrames={DURATION6} fps={30} width={1080} height={1920} />
    <Composition id="Part7" component={Part7} durationInFrames={DURATION7} fps={30} width={1080} height={1920} />
  </>
);

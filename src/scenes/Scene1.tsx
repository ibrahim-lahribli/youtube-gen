// S1 — The Promise (0.0–7.0 s, frames 0–210).
// Golden-hour exterior: locked-off wide → slow dolly-in (4 %/s) → accelerating
// push into a single panel cell from 5.4 s until the black-mirror surface
// fills the frame for the S2 scale-through match cut. Headline at 5.9 s only —
// the first five seconds carry no text, title card or ident (brief §10.6).
import { AbsoluteFill, interpolate } from "remotion";
import { CAMERA_TARGETS } from "../components/house/geometry";
import { HouseExterior } from "../components/house/HouseExterior";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { Motes } from "../components/fx/Motes";
import { FlareSweep } from "../components/fx/FlareSweep";
import { Vignette } from "../components/fx/Vignette";
import { LowerThird } from "../components/text/LowerThird";
import { SCENES, S1_MOTION, ease, palette } from "../tokens";

const S1 = SCENES[0]; // local === absolute (from === 0)

// 4 %/s from the storyboard; the dive segment runs diveFrom → scene end.
const preDiveScale = (f: number, fps: number): number =>
  interpolate(f, [0, S1_MOTION.diveFrom], [1, 1 + (0.04 * S1_MOTION.diveFrom) / fps], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });

const frameToPose = (f: number, fps: number): CameraPose => ({
  scale:
    f < S1_MOTION.diveFrom
      ? preDiveScale(f, fps)
      : // P6: directional motion blur on frames 204–209 of the blow-past.
        interpolate(f, [S1_MOTION.diveFrom, S1.durationInFrames], [preDiveScale(S1_MOTION.diveFrom, fps), 20], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: ease.pushIn,
        }),
  tx: 0,
  ty: interpolate(f, [S1_MOTION.diveFrom, S1.durationInFrames], [0, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.pushIn,
  }),
  origin: CAMERA_TARGETS.panels.origin,
});

export const Scene1: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <CameraRig frameToPose={frameToPose}>
        <HouseExterior timeOfDay="golden" />
        <Motes />
        <FlareSweep startFrame={S1_MOTION.flare} />
      </CameraRig>
      <Vignette durationInFrames={S1.durationInFrames} tighten={6} />
      <LowerThird
        text="HOW DOES SUNLIGHT BECOME ELECTRICITY?"
        from={S1_MOTION.flare}
        fadeInFrames={S1_MOTION.headlineFade}
      />
    </AbsoluteFill>
  );
};

// S8 — Lights On (63.0–75.0 s, frames 1890–2250).
// Stage 1: circuit cutaway over the dusk house, zones lighting fridge →
// lights → grid. Stage 2: the crane-back lands on the identical S1
// composition at dusk — same house, same camera position, panels dark,
// windows glowing. Narration-free beat (2031–2076) and closing line
// (2076–2232) play on an essentially locked, text-free frame; the fade to
// ink runs exactly 2232–2250, inside this scene so the 2250-frame sum holds.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { HouseExterior } from "../components/house/HouseExterior";
import { HouseCutaway } from "../components/house/HouseCutaway";
import { CAMERA_TARGETS } from "../components/house/geometry";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { Vignette } from "../components/fx/Vignette";
import { CLOSING_FADE, SCENES, S8_ZONES, ease, palette } from "../tokens";

const S8 = SCENES[7];
const craneToLocal = S8_ZONES.craneTo - S8.from; // 180
const stage2ToLocal = S8_ZONES.stage2From - S8.from; // 186
const fadeToLocal = CLOSING_FADE.from - S8.from; // 342

const frameToPose = (f: number): CameraPose => ({
  scale: interpolate(
    f,
    [0, craneToLocal, S8.durationInFrames],
    [2.6, 1, 1.006],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease.outExpo,
    },
  ),
  tx: 0,
  ty: interpolate(f, [0, craneToLocal, S8.durationInFrames], [90, 0, 4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  }),
  origin: CAMERA_TARGETS.facade.origin,
});

// Ink overlay for the final 18 frames — frame 2249 (local 359) sits at
// ~0.94 so the still dusk wide remains the last image under the fade.
const ClosingFade: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [fadeToLocal, S8.durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return <AbsoluteFill style={{ backgroundColor: palette.ink, opacity }} />;
};

export const Scene8: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <CameraRig frameToPose={frameToPose}>
        <HouseExterior timeOfDay="dusk" />
        <HouseCutaway />
      </CameraRig>
      <Vignette durationInFrames={stage2ToLocal} tighten={3} />
      <ClosingFade />
    </AbsoluteFill>
  );
};

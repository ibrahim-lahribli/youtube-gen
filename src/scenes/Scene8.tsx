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

// Crane-back progress: knots at the three activation beats (local 36/72/108)
// plus one mid-settle knot, with monotonically decreasing steps so the camera
// keeps visibly retreating through the illumination sequence and eases to rest
// at 2070. Scale and ty share this single progress value, so the zoom and the
// rise can never drift apart.
// Monotone C1 cubic Hermite (Fritsch–Carlson) through the knots: velocity is
// continuous across every knot and zero at both ends (the crane starts from
// rest and settles without a jolt); harmonic-mean tangents keep p monotonic.
const CRANE_T = [0, 36, 72, 108, 144, craneToLocal] as const;
const CRANE_P = [0, 0.3, 0.55, 0.75, 0.9, 1] as const;

const craneSecants = CRANE_P.slice(1).map(
  (p, i) => (p - CRANE_P[i]) / (CRANE_T[i + 1] - CRANE_T[i]),
);

const craneTangents = CRANE_T.map((_, i): number => {
  if (i === 0 || i === CRANE_T.length - 1) return 0; // rest at both ends
  const m0 = craneSecants[i - 1];
  const m1 = craneSecants[i];
  if (m0 * m1 <= 0) return 0;
  return (3 * (m0 + m1)) / ((2 * m1 + m0) / m0 + (2 * m0 + m1) / m1);
});

const craneProgress = (f: number): number => {
  if (f <= CRANE_T[0]) return CRANE_P[0];
  if (f >= craneToLocal) return 1;
  let i = 0;
  while (f > CRANE_T[i + 1]) i += 1;
  const h = CRANE_T[i + 1] - CRANE_T[i];
  const s = (f - CRANE_T[i]) / h;
  const s2 = s * s;
  const s3 = s2 * s;
  return (
    (2 * s3 - 3 * s2 + 1) * CRANE_P[i] +
    (s3 - 2 * s2 + s) * h * craneTangents[i] +
    (-2 * s3 + 3 * s2) * CRANE_P[i + 1] +
    (s3 - s2) * h * craneTangents[i + 1]
  );
};

const frameToPose = (f: number): CameraPose => ({
  scale:
    2.6 - 1.6 * craneProgress(f) +
    interpolate(f, [craneToLocal, S8.durationInFrames], [0, 0.006], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease.outExpo,
    }),
  tx: 0,
  ty:
    90 - 90 * craneProgress(f) +
    interpolate(f, [craneToLocal, S8.durationInFrames], [0, 4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease.outExpo,
    }),
  origin: CAMERA_TARGETS.facade.origin,
});

// Stage 1 plays over the dark dusk exterior; the windows come up with the
// cutaway peel at 2076 as the single payoff. Local frame domain (inside the
// S8 Sequence), so the check is against stage2ToLocal, never absolute 2076.
const DuskHouse: React.FC = () => {
  const frame = useCurrentFrame();
  return <HouseExterior timeOfDay="dusk" windowsLit={frame >= stage2ToLocal} />;
};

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
        <DuskHouse />
        <HouseCutaway />
      </CameraRig>
      <Vignette durationInFrames={stage2ToLocal} tighten={3} />
      <ClosingFade />
    </AbsoluteFill>
  );
};

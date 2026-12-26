// The 5.9 s light flare: a diagonal sunCore band sweeping across the panel
// array, self-timed from its start frame. Deterministic, no assets.

import { interpolate, useCurrentFrame } from "remotion";
import { planePoint } from "../house/geometry";
import { ease, palette } from "../../tokens";

const SWEEP_FRAMES = 14;
const TAIL_FADE = 16;

const bandPolygon = (uCenter: number): string => {
  const u0 = Math.max(0, uCenter - 0.22);
  const u1 = Math.min(1, uCenter + 0.05);
  return [planePoint(u0, 0), planePoint(u1, 0), planePoint(u1, 1), planePoint(u0, 1)]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
};

export const FlareSweep: React.FC<{ readonly startFrame: number }> = ({ startFrame }) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) {
    return null;
  }
  const progress = interpolate(
    frame,
    [startFrame, startFrame + SWEEP_FRAMES],
    [0.05, 1.1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease.outExpo },
  );
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 4, startFrame + SWEEP_FRAMES, startFrame + SWEEP_FRAMES + TAIL_FADE],
    [0, 0.85, 0.5, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <svg
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        <linearGradient id="flare-grad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={palette.sunCore} stopOpacity="0" />
          <stop offset="0.5" stopColor={palette.sunCore} stopOpacity="0.9" />
          <stop offset="1" stopColor={palette.sunCore} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={bandPolygon(progress)} fill="url(#flare-grad)" opacity={opacity} />
    </svg>
  );
};

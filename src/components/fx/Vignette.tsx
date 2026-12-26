// Subtle vignette with optional in-scene tightening (storyboard S1: "vignette
// tightening 6 %"). A scaled oversized gradient overlay — no filters, so it
// renders identically in Studio and in stills.

import { interpolate, useCurrentFrame } from "remotion";
import { ease, palette } from "../../tokens";

const withAlpha = (hex: string, alpha: number): string => {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const Vignette: React.FC<{
  readonly durationInFrames: number;
  readonly tighten?: number; // % of frame the vignette closes by across the scene
}> = ({ durationInFrames, tighten = 0 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  const ring = withAlpha(palette.ink, 0.5);
  const core = withAlpha(palette.ink, 0);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: "-30%",
          background: `radial-gradient(closest-side at 50% 50%, ${core} 56%, ${ring} 100%)`,
          scale: String(1.25 - (tighten / 100) * progress),
        }}
      />
    </div>
  );
};

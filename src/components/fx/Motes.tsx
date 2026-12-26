// S1-only dust motes. Deterministic: every parameter comes from remotion's
// seeded random(), never Math.random. Brief §4: "Deep-background star/dust
// motes only in scene 1" — restrained, 22 points.

import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, palette } from "../../tokens";

const triangle = (t: number): number => (t < 0.5 ? t * 2 : 2 - t * 2);

export const Motes: React.FC<{ readonly count?: number; readonly seed?: string }> = ({
  count = 22,
  seed = "s1-motes",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <svg
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      {Array.from({ length: count }, (_, i) => {
        const x0 = random(`${seed}-${i}-x`) * 1840 + 40;
        const y0 = random(`${seed}-${i}-y`) * 640 + 80;
        const size = 2 + random(`${seed}-${i}-s`) * 3;
        const cycle = Math.round((3 + random(`${seed}-${i}-c`) * 2.4) * fps);
        const phase = random(`${seed}-${i}-p`);
        const driftX = 8 + random(`${seed}-${i}-dx`) * 16;
        const bobY = 10 + random(`${seed}-${i}-dy`) * 8;
        const baseOpacity = 0.06 + random(`${seed}-${i}-o`) * 0.1;
        const loop = triangle((((frame / cycle) + phase) % 1) as number);
        const eased = ease.inOutSoft(loop);
        return (
          <circle
            key={`mote-${i}`}
            cx={x0 + driftX * (eased * 2 - 1)}
            cy={y0 + bobY * (eased - 0.5) * 2}
            r={size}
            fill={palette.sunCore}
            opacity={baseOpacity * (0.55 + 0.45 * eased)}
          />
        );
      })}
    </svg>
  );
};

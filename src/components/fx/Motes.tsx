// Seeded dust motes. Deterministic: every parameter comes from remotion's
// seeded random(), never Math.random. Brief §4: "Deep-background star/dust
// motes only in scene 1" — restrained, 22 points. The optional region lets
// S6 place them inside its window light shaft (storyboard S6 ambient).

import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, palette } from "../../tokens";

const triangle = (t: number): number => (t < 0.5 ? t * 2 : 2 - t * 2);

export const Motes: React.FC<{
  readonly count?: number;
  readonly seed?: string;
  readonly viewW?: number; // viewBox width; default keeps S1 byte-identical
  readonly region?: { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number };
}> = ({ count = 22, seed = "s1-motes", viewW = 1920, region }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rx0 = region?.x0 ?? 40;
  const rx1 = region?.x1 ?? viewW - 40;
  const ry0 = region?.y0 ?? 80;
  const ry1 = region?.y1 ?? 720;
  return (
    <svg
      viewBox={`0 0 ${viewW} 1080`}
      style={{
        position: "absolute",
        inset: 0,
        // Explicit px so wide viewBoxes (S6's 2400-unit room space) share the
        // room layers' coordinate space; at the default 1920 this equals the
        // viewport, keeping S1 output unchanged.
        width: viewW,
        height: 1080,
      }}
    >
      {Array.from({ length: count }, (_, i) => {
        const x0 = random(`${seed}-${i}-x`) * (rx1 - rx0) + rx0;
        const y0 = random(`${seed}-${i}-y`) * (ry1 - ry0) + ry0;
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

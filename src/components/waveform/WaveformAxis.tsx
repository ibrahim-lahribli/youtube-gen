// ART-8 — the shared zero axis both supply traces are drawn on. One axis,
// one scale: the mismatch reads as shape, not size. No glow (TOK-6).

import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export const WaveformAxis: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly zeroY: number;
  readonly reveal: number; // 0–1, drawn on by the scene
}> = ({ x0, x1, zeroY, reveal }) => {
  const len = x1 - x0;
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <line
        x1={x0}
        y1={zeroY}
        x2={x1}
        y2={zeroY}
        stroke={palette.siliconEdge}
        strokeWidth={2.5}
        opacity={0.7}
        strokeDasharray={len}
        strokeDashoffset={len * (1 - reveal)}
      />
      <line
        x1={x0}
        y1={zeroY - 10}
        x2={x0}
        y2={zeroY + 10}
        stroke={palette.siliconEdge}
        strokeWidth={2}
        opacity={0.5 * Math.min(1, reveal * 4)}
      />
    </svg>
  );
};

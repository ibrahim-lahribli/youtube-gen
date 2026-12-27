// ART-8 — the flat cyan DC trace, drawn on by dashoffset like the S5
// micro-diagram. Same trace lineage: optional arrowhead, same stroke weight.

import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export const WaveformDc: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly y: number;
  readonly reveal: number; // 0–1
  readonly width?: number;
  readonly color?: string;
  readonly withArrowHead?: boolean;
}> = ({ x0, x1, y, reveal, width = 5, color = palette.electronCyan, withArrowHead = false }) => {
  const len = x1 - x0;
  const headOpacity = withArrowHead ? Math.max(0, Math.min(1, (reveal - 0.8) / 0.2)) : 0;
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <path
        d={`M ${x0} ${y} L ${x1} ${y}`}
        stroke={color}
        strokeWidth={width}
        fill="none"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - Math.max(0, Math.min(1, reveal)))}
      />
      {withArrowHead ? (
        <path
          d={`M ${x1} ${y} L ${x1 - 20} ${y - 14} M ${x1} ${y} L ${x1 - 20} ${y + 14}`}
          stroke={color}
          strokeWidth={width}
          fill="none"
          opacity={headOpacity}
        />
      ) : null}
    </svg>
  );
};

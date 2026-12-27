// ART-7 — neutral wire rails. No glow on wires (TOK-6): a dark core over a
// silicon-edge rail, nothing else.

import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export const WireFlow: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly y: number;
}> = ({ x0, x1, y }) => (
  <svg
    width={WIDTH}
    height={HEIGHT}
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  >
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={palette.siliconEdge} strokeWidth={6} opacity={0.8} />
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={palette.ink} strokeWidth={1} opacity={0.6} />
  </svg>
);

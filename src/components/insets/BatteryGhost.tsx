// ART-14 — translucent AA battery ghost (S4 collection beat). Its own +/−
// terminals align spatially with the cell's: the comparison is made by
// placement, never said. Slides in and fades over the storyboard's 12 frames.

import { interpolate, useCurrentFrame } from "remotion";
import { palette, type } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";
import { TERMINALS } from "../mechanism/CellCrossSection";

const GHOST_X = 1750;
const GHOST_W = 78;

export const BatteryGhost: React.FC<{ readonly from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [from, from + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (p <= 0) {
    return null;
  }
  const top = TERMINALS.plus.y - 30;
  const bottom = TERMINALS.minus.y + 30;
  const x = GHOST_X + (1 - p) * 110;
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: "absolute", inset: 0, opacity: p * 0.55 }}
    >
      <rect x={x} y={top} width={GHOST_W} height={bottom - top} rx={10} fill="none" stroke={palette.paperText} strokeWidth={3} />
      <rect x={x + GHOST_W / 2 - 12} y={top - 14} width={24} height={14} rx={4} fill={palette.paperText} />
      <text x={x + GHOST_W / 2} y={top + 34} textAnchor="middle" fontFamily={type.labelFamily} fontSize={34} fill={palette.paperText}>+</text>
      <text x={x + GHOST_W / 2} y={bottom - 16} textAnchor="middle" fontFamily={type.labelFamily} fontSize={34} fill={palette.paperText}>−</text>
    </svg>
  );
};

// ART-6 — the front contact grid (DOE's "grid-like lines") and the plain
// back contact. ignite (0–1) reveals the fingers left→right: the contacts are
// where the current leaves. Reused glowing cyan at the head of S5.

import { BACK_BOTTOM, CELL } from "./CellCrossSection";
import { electron, palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

const FINGERS = 9;

export const ContactGrid: React.FC<{
  readonly ignite: number; // 0–1 left→right ignition progress
  readonly splitZ: number;
  readonly glow: boolean;
}> = ({ ignite, splitZ, glow }) => {
  const half = splitZ / 2;
  const step = (CELL.x1 - CELL.x0) / FINGERS;
  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(0 ${-half})`}>
        {/* busbar along the front face */}
        <rect x={CELL.x0 - 30} y={CELL.frontTop - 14} width={CELL.x1 - CELL.x0 + 90} height={10} fill={glow ? electron.fill : palette.siliconEdge} opacity={glow ? 0.9 : 0.7} />
        {Array.from({ length: FINGERS }, (_, i) => {
          const x = CELL.x0 + i * step + step / 2;
          const on = ignite * (FINGERS + 1) > i;
          return (
            <rect key={i} x={x - 3} y={CELL.frontTop} width={6} height={CELL.layerH} fill={on && glow ? electron.fill : palette.siliconEdge} opacity={on ? 0.85 : 0.4} />
          );
        })}
      </g>
      <g transform={`translate(0 ${half})`}>
        <rect x={CELL.x0 - 30} y={BACK_BOTTOM + 4} width={CELL.x1 - CELL.x0 + 30} height={10} fill={palette.siliconEdge} opacity={0.6} />
      </g>
    </svg>
  );
};

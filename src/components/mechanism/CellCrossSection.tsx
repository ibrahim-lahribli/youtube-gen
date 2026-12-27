// ART-5 — the cell cross-section (S4–S5): a slim sandwich, cool front layer,
// warm back layer, and the field band between them. The band is a FIXED
// spatial gradient — it brightens toward the front face and is never keyed to
// the frame (P2 gate: no gate, no bounce, no moving band). Exports the
// geometry the charges, contacts and battery ghost align to.

import { cell, palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export const CELL = {
  x0: 360,
  x1: 1560,
  frontTop: 400,
  layerH: 140,
  bandH: cell.bandWidth,
} as const;

export const BAND_TOP = CELL.frontTop + CELL.layerH;
export const BACK_TOP = BAND_TOP + CELL.bandH;
export const BACK_BOTTOM = BACK_TOP + CELL.layerH;
export const BAND_CENTER = BAND_TOP + CELL.bandH / 2;
export const FRONT_TARGET_Y = CELL.frontTop + 26; // electrons collect here
export const BACK_TARGET_Y = BACK_BOTTOM - 26; // gaps retreat here
export const TERMINALS = {
  plus: { x: CELL.x1 + 46, y: CELL.frontTop + CELL.layerH / 2 },
  minus: { x: CELL.x1 + 46, y: BACK_TOP + CELL.layerH / 2 },
} as const;

export const CellCrossSection: React.FC<{
  readonly splitZ: number; // px of layer separation (0 → cell.zSplit)
}> = ({ splitZ }) => {
  const half = splitZ / 2;
  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        {/* The static band: brightens steadily toward the front face. */}
        <linearGradient id="cell-band" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={palette.frontLayer} stopOpacity="0.25" />
          <stop offset="55%" stopColor={palette.electronGlow} stopOpacity="0.35" />
          <stop offset="100%" stopColor={palette.sunCore} stopOpacity="0.75" />
        </linearGradient>
      </defs>
      <g transform={`translate(0 ${-half})`}>
        <rect x={CELL.x0} y={CELL.frontTop} width={CELL.x1 - CELL.x0} height={CELL.layerH} fill={palette.frontLayer} opacity={0.9} />
      </g>
      <rect x={CELL.x0} y={BAND_TOP} width={CELL.x1 - CELL.x0} height={CELL.bandH} fill="url(#cell-band)" />
      <g transform={`translate(0 ${half})`}>
        <rect x={CELL.x0} y={BACK_TOP} width={CELL.x1 - CELL.x0} height={CELL.layerH} fill={palette.backLayer} opacity={0.9} />
      </g>
    </svg>
  );
};

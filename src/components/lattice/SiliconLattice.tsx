// ART-2 — SiliconLattice: three parallax planes of silicon nodes/bonds.
// Presentational: the scene owns all frame math and passes plain numbers.
// Static plane markup is built once (pure geometry); motion is only the
// per-plane translate/scale, so scrolling stays cheap and deterministic.

import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { lattice, palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";
import { BOUNDARY_GAP_RATIO, colsFor, nodeAt, planeDepth, planeStyle, rowsFor, SCROLL_RESERVE } from "./LatticeGeometry";

type PlaneArt = {
  readonly blur: string;
  readonly contrast: number;
  readonly bonds: string;
  readonly nodes: ReadonlyArray<{ x: number; y: number; r: number }>;
};

const buildPlane = (plane: number, scrollReserve: number): PlaneArt => {
  const { blur, contrast } = planeStyle(plane);
  const depth = planeDepth(plane);
  const step = plane === 2 ? 2 : 1; // back plane is sparser, heavily blurred
  const cols = Math.ceil(colsFor(plane, scrollReserve) / step);
  const rows = Math.ceil(rowsFor(plane) / step);
  const get = (c: number, r: number) => nodeAt(plane, c * step, r * step);
  let d = "";
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      const n = get(c, r);
      const right = get(c + 1, r);
      const below = get(c, r + 1);
      const belowRight = get(c + 1, r + 1);
      d += `M ${n.x} ${n.y} L ${right.x} ${right.y} `;
      d += `M ${n.x} ${n.y} L ${below.x} ${below.y} `;
      d += `M ${right.x} ${right.y} L ${belowRight.x} ${belowRight.y} `;
    }
  }
  const nodes = [];
  for (let r = 0; r <= rows; r += 1) {
    for (let c = 0; c <= cols; c += 1) {
      const n = get(c, r);
      nodes.push({ x: n.x, y: n.y, r: lattice.nodeRadius * depth });
    }
  }
  return { blur, contrast, bonds: d, nodes };
};

export const SiliconLattice: React.FC<{
  readonly scrollX: number; // front-plane px scrolled to the left
  readonly shimmer: number; // 0–1 triangle phase → ±shimmerBound scale
  readonly scrollReserve?: number; // plane width beyond the frame; S5 trucks further
  readonly boundaryGapX?: number; // front-plane x of the S1 cell-boundary graze
  readonly boundaryGapOpacity?: number;
}> = ({ scrollX, shimmer, scrollReserve = SCROLL_RESERVE, boundaryGapX, boundaryGapOpacity = 0 }) => {
  const planes = useMemo(
    () => [0, 1, 2].map((plane) => buildPlane(plane, scrollReserve)),
    [scrollReserve],
  );
  const scale = 1 + (shimmer * 2 - 1) * lattice.shimmerBound;
  const gapWidth = lattice.pitch * BOUNDARY_GAP_RATIO;
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="lattice-gap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={palette.sunCore} stopOpacity="0" />
            <stop offset="50%" stopColor={palette.sunCore} stopOpacity="0.9" />
            <stop offset="100%" stopColor={palette.sunCore} stopOpacity="0" />
          </linearGradient>
        </defs>
        {planes.map((art, plane) => {
          const depth = planeDepth(plane);
          return (
            <g
              key={plane}
              style={{
                filter: art.blur === "0px" ? undefined : `blur(${art.blur})`,
                opacity: art.contrast,
                transform: `translate(${-scrollX * depth}px, 0) scale(${scale})`,
                transformOrigin: `${WIDTH / 2}px ${HEIGHT / 2}px`,
              }}
            >
              <path d={art.bonds} stroke={palette.siliconEdge} strokeWidth={1.5 * depth} fill="none" />
              {art.nodes.map((n, i) => (
                <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={palette.siliconNode} />
              ))}
            </g>
          );
        })}
        {boundaryGapX !== undefined && boundaryGapOpacity > 0 ? (
          <rect
            x={boundaryGapX - gapWidth / 2 - scrollX}
            y={0}
            width={gapWidth}
            height={HEIGHT}
            fill="url(#lattice-gap)"
            opacity={boundaryGapOpacity}
          />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

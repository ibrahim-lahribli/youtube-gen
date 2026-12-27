// ART-8 — the illustrative amber AC sine. Revealed by an x-parameterized
// clip, not arc-length dashoffset: a constant horizontal rate makes the pen
// fastest at the zero crossings and visibly hesitate at each crest — the
// physically correct read for a sinusoid. No time ticks, no Hz: the crest
// count is composition, never a measurement.

import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";
import { buildSinePath } from "./waveGeometry";

export const WaveformAc: React.FC<{
  readonly x0: number;
  readonly x1: number;
  readonly zeroY: number;
  readonly ampPx: number;
  readonly periodPx: number;
  readonly reveal: number; // 0–1, horizontal draw progress
  readonly clipId: string; // required: ids are document-global in Studio
  readonly width?: number;
  readonly color?: string;
}> = ({
  x0,
  x1,
  zeroY,
  ampPx,
  periodPx,
  reveal,
  clipId,
  width = 5,
  color = palette.acAmber,
}) => {
  const d = buildSinePath(x0, x1, zeroY, ampPx, periodPx);
  const w = Math.max(0, (x1 - x0) * Math.min(1, Math.max(0, reveal)));
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={x0 - 2} y={zeroY - ampPx - 30} width={w} height={2 * ampPx + 60} />
        </clipPath>
      </defs>
      <path
        d={d}
        stroke={color}
        strokeWidth={width}
        fill="none"
        strokeLinecap="butt"
        clipPath={`url(#${clipId})`}
      />
    </svg>
  );
};

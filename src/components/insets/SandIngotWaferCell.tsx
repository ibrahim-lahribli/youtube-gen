// ART-13 — sand grain → ingot → wafer → cell, the four-step origin strip.
// Bottom-right at ~22 % frame width, stepping in after the storyboard's
// 10.5 s beat. The 36 px caption is decorative scale (storyboard S2, exempt
// from the 44 px floor — flagged for review confirmation).

import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { palette, safe, type } from "../../tokens";
import { WIDTH } from "../../timeline";

const STEP = 16; // frames between icon steps

const SandGrain: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    {[
      [10, 34],
      [22, 40],
      [16, 26],
      [28, 32],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={4} fill={palette.sunBodyFrom} />
    ))}
  </g>
);

const Ingot: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={4} y={18} width={40} height={26} rx={3} fill={palette.siliconNode} stroke={palette.siliconEdge} />
    <path d="M 4 18 L 14 10 L 54 10 L 44 18 Z" fill={palette.siliconEdge} />
    <path d="M 44 18 L 54 10 L 54 36 L 44 44 Z" fill={palette.siliconNode} stroke={palette.siliconEdge} strokeWidth={0.5} />
  </g>
);

const Wafer: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <ellipse cx={26} cy={34} rx={26} ry={6} fill={palette.siliconEdge} />
    <ellipse cx={26} cy={31} rx={26} ry={6} fill={palette.siliconNode} stroke={palette.siliconEdge} strokeWidth={0.5} />
  </g>
);

const Cell: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={3} y={10} width={46} height={40} rx={2} fill={palette.frontLayer} />
    {[18, 30, 42].map((gx) => (
      <line key={gx} x1={gx} y1={10} x2={gx} y2={50} stroke={palette.ink} strokeWidth={1.5} opacity={0.6} />
    ))}
  </g>
);

export const SandIngotWaferCell: React.FC<{
  readonly from: number; // scene-local frame the strip begins
  readonly captionFrom: number; // scene-local frame the caption appears
  readonly softness: number; // 0–1: rack-focus blur applied to the whole inset
}> = ({ from, captionFrom, softness }) => {
  const frame = useCurrentFrame();
  const stripOpacity = interpolate(frame, [from, from + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const stepOpacity = (i: number) =>
    interpolate(frame, [from + 6 + i * STEP, from + 6 + i * STEP + 8], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const captionOpacity = interpolate(frame, [captionFrom, captionFrom + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const width = Math.round(WIDTH * 0.22);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          right: safe.side,
          bottom: safe.topBottom,
          width,
          opacity: stripOpacity,
          filter: softness > 0 ? `blur(${(softness * 4).toFixed(1)}px)` : undefined,
        }}
      >
        <svg width={width} height={64} viewBox={`0 0 ${width} 64`}>
          {[SandGrain, Ingot, Wafer, Cell].map((Icon, i) => (
            <g key={i} opacity={stepOpacity(i)}>
              <Icon x={i * (width / 4) + 8} />
              {i < 3 ? (
                <path
                  d={`M ${i * (width / 4) + 62} 32 L ${i * (width / 4) + width / 4 - 10} 32`}
                  stroke={palette.siliconEdge}
                  strokeWidth={2}
                  opacity={stepOpacity(i + 1)}
                />
              ) : null}
            </g>
          ))}
        </svg>
        <div
          style={{
            opacity: captionOpacity * type.paperOpacity,
            fontFamily: type.labelFamily,
            fontSize: type.sizes.decorativeSmall,
            letterSpacing: type.labelTracking,
            color: palette.paperText,
            textAlign: "right",
            marginTop: 8,
          }}
        >
          sand → ingot → wafer → cell
        </div>
      </div>
    </AbsoluteFill>
  );
};

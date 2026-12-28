// ART-9 — the grey inverter box: the only cool, industrial object in the
// warm scenes. Same silhouette as the S5 crane-up seed (rounded grey rect,
// vent slots). Renders as an SVG <g> so each scene owns its own layer,
// blur and conduit routing. The LED is a light source, so its halation
// is allowed (TOK-6).

import { halationDefs, halationFill } from "../fx/Halation";
import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

// The LED sits inset from the box's bottom-left corner; scenes that want to
// originate light from the indicator (S7's switch-on pulse) use this instead
// of re-deriving the position.
export const LED_INSET = { dx: 22, dy: -18 } as const;

export const InverterBox: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w?: number;
  readonly h?: number;
  readonly ledOn: number; // 0–1
}> = ({ x, y, w = 150, h = 190, ledOn }) => {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill={palette.siliconNode}
        opacity={0.55}
        stroke={palette.siliconEdge}
        strokeWidth={3}
      />
      <rect x={x + w * 0.2} y={y + h * 0.18} width={w * 0.6} height={12} rx={6} fill={palette.siliconEdge} opacity={0.6} />
      <rect x={x + w * 0.2} y={y + h * 0.18 + 24} width={w * 0.6} height={12} rx={6} fill={palette.siliconEdge} opacity={0.45} />
      <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y - 40} stroke={palette.siliconEdge} strokeWidth={5} />
      {ledOn > 0 ? (
        <>
          {halationDefs("s7-led-halo", "edge", palette.sunCore)}
          <ellipse cx={x + LED_INSET.dx} cy={y + h + LED_INSET.dy} rx={16} ry={10} fill={halationFill("s7-led-halo")} opacity={0.25 * ledOn} />
          <circle cx={x + LED_INSET.dx} cy={y + h + LED_INSET.dy} r={6} fill={palette.sunCore} opacity={ledOn} />
        </>
      ) : null}
    </g>
  );
};

// The 55.0 s switch-on: a restrained white-warm pulse expanding from the
// box across the frame over 6 frames. Never pure white, never past 0.85.
export const LedPulse: React.FC<{
  readonly cx: number;
  readonly cy: number;
  readonly progress: number; // 0–1 over the pulse
}> = ({ cx, cy, progress }) => {
  const r = 60 + 2340 * progress;
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <radialGradient id="s7-led-pulse">
          <stop offset="0" stopColor={palette.sunCore} stopOpacity="0.85" />
          <stop offset="0.5" stopColor={palette.sunCore} stopOpacity="0.3" />
          <stop offset="1" stopColor={palette.sunCore} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="url(#s7-led-pulse)" opacity={1 - progress} />
    </svg>
  );
};

// ART-1 — the one house, two states. Both timeOfDay modes consume the exact
// same geometry constants, so S1 (golden hour) and S8 (dusk) are the same
// location by construction. No camera logic lives here: the parent scene
// owns pose and beats; the only frame subscription is the ray shimmer.

import { useCurrentFrame } from "remotion";
import {
  BACKGROUND_RIDGES,
  HORIZON_Y,
  HOUSE,
  PANEL_ARRAY_POLY,
  PANEL_CELLS,
  PANEL_PLANE,
  SUBSTATION,
  SUN_ORIGIN,
  UTILITY_POLE,
  VIEWBOX,
} from "./geometry";
import { ease, palette } from "../../tokens";

const RAYS = Array.from({ length: 7 }, (_, i) => ({
  angle: ((-2 + i * 4.1 + i * i * 0.35) * Math.PI) / 180,
  spread: ((0.8 + (i % 3) * 0.6) * Math.PI) / 180,
  base: 0.5 + (i % 4) * 0.16,
  period: 90 + (i % 5) * 24,
  phase: (i * 31) % 100,
}));

const rayPolygon = (angle: number, spread: number, length: number): string => {
  const x1 = SUN_ORIGIN[0] + length * Math.cos(angle - spread);
  const y1 = SUN_ORIGIN[1] + length * Math.sin(angle - spread);
  const x2 = SUN_ORIGIN[0] + length * Math.cos(angle + spread);
  const y2 = SUN_ORIGIN[1] + length * Math.sin(angle + spread);
  return `${SUN_ORIGIN[0]},${SUN_ORIGIN[1]} ${x1.toFixed(0)},${y1.toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}`;
};

const triangle = (t: number): number => (t < 0.5 ? t * 2 : 2 - t * 2);

const VolumetricRays: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <g>
      {RAYS.map((ray, i) => {
        const t = ((frame + ray.phase) % ray.period) / ray.period;
        const shimmer = 0.7 + 0.45 * ease.inOutSoft(triangle(t));
        return (
          <polygon
            key={`ray-${i}`}
            points={rayPolygon(ray.angle, ray.spread, 2400)}
            fill="url(#ray-grad)"
            opacity={0.32 * ray.base * shimmer}
          />
        );
      })}
    </g>
  );
};

export const HouseExterior: React.FC<{
  readonly timeOfDay: "golden" | "dusk";
  // Dusk only: false keeps the exterior windows dark during the S8 cutaway
  // stage so the payoff at 2076 is the first time they glow. Golden ignores it.
  readonly windowsLit?: boolean;
}> = ({ timeOfDay, windowsLit = true }) => {
  const golden = timeOfDay === "golden";
  const windowsDark = golden || !windowsLit;
  return (
    <svg
      viewBox={`0 0 ${VIEWBOX.w} ${VIEWBOX.h}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      <defs>
        {golden ? (
          <linearGradient id="sky-golden" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.ink} />
            <stop offset="0.55" stopColor={palette.deepBlue} />
            <stop offset="0.88" stopColor={palette.deepBlue} />
            <stop offset="1" stopColor={palette.sunBodyTo} stopOpacity="0.22" />
          </linearGradient>
        ) : (
          <linearGradient id="sky-dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={palette.ink} />
            <stop offset="0.72" stopColor={palette.deepBlue} />
            <stop offset="1" stopColor={palette.siliconEdge} stopOpacity="0.14" />
          </linearGradient>
        )}
        <radialGradient
          id="sun-glow"
          gradientUnits="userSpaceOnUse"
          cx={SUN_ORIGIN[0] + 40}
          cy={SUN_ORIGIN[1] + 20}
          r="780"
        >
          <stop offset="0" stopColor={palette.sunCore} stopOpacity="0.38" />
          <stop offset="0.35" stopColor={palette.sunBodyFrom} stopOpacity="0.2" />
          <stop offset="1" stopColor={palette.sunBodyTo} stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="ray-grad"
          gradientUnits="userSpaceOnUse"
          x1={SUN_ORIGIN[0]}
          y1={SUN_ORIGIN[1]}
          x2="1500"
          y2="760"
        >
          <stop offset="0" stopColor={palette.sunCore} stopOpacity="0.55" />
          <stop offset="0.45" stopColor={palette.photonAmber} stopOpacity="0.2" />
          <stop offset="1" stopColor={palette.photonAmber} stopOpacity="0" />
        </linearGradient>
        {/* userSpace so the whole array is ONE mirror: lit at the ridge,
            falling to ink by the eave — the dive lands in the dark half
            so frames 204–209 blow past in near-#0A1118 for the S2 cut */}
        <linearGradient
          id="cell-golden"
          gradientUnits="userSpaceOnUse"
          x1={PANEL_PLANE.ridgeBack[0]}
          y1={PANEL_PLANE.ridgeBack[1]}
          x2={PANEL_PLANE.eaveFront[0]}
          y2={PANEL_PLANE.eaveFront[1]}
        >
          <stop offset="0" stopColor={palette.siliconNode} stopOpacity="0.3" />
          <stop offset="0.55" stopColor={palette.ink} stopOpacity="0.92" />
          <stop offset="1" stopColor={palette.ink} />
        </linearGradient>
        <linearGradient id="array-base" x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor={palette.siliconNode} stopOpacity="0.55" />
          <stop offset="1" stopColor={palette.siliconEdge} stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="mirror-streak" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0.02" stopColor={palette.sunCore} stopOpacity="0" />
          <stop offset="0.3" stopColor={palette.sunCore} stopOpacity="0.9" />
          <stop offset="0.58" stopColor={palette.sunCore} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="window-bloom">
          <stop offset="0" stopColor={palette.windowLight} stopOpacity="0.5" />
          <stop offset="0.55" stopColor={palette.acAmber} stopOpacity="0.18" />
          <stop offset="1" stopColor={palette.acAmber} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={palette.deepBlue} stopOpacity="0.55" />
          <stop offset="0.12" stopColor={palette.ink} />
          <stop offset="1" stopColor={palette.ink} />
        </linearGradient>
        <linearGradient id="haze" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={palette.sunBodyFrom} stopOpacity="0.09" />
          <stop offset="0.7" stopColor={palette.sunBodyFrom} stopOpacity="0.02" />
          <stop offset="1" stopColor={palette.sunBodyFrom} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* sky */}
      <rect
        x="0"
        y="0"
        width={VIEWBOX.w}
        height={VIEWBOX.h}
        fill={golden ? "url(#sky-golden)" : "url(#sky-dusk)"}
      />
      {golden ? (
        <ellipse
          cx={SUN_ORIGIN[0] + 40}
          cy={SUN_ORIGIN[1] + 20}
          rx="820"
          ry="560"
          fill="url(#sun-glow)"
        />
      ) : null}
      {golden ? <VolumetricRays /> : null}

      {/* distant depth: tree-line silhouettes */}
      {BACKGROUND_RIDGES.map((ridge, i) => (
        <polygon
          key={`ridge-${i}`}
          points={ridge.points}
          fill={palette.deepBlue}
          opacity={ridge.opacity}
        />
      ))}

      {/* ground */}
      <rect
        x="0"
        y={HORIZON_Y}
        width={VIEWBOX.w}
        height={VIEWBOX.h - HORIZON_Y}
        fill="url(#ground)"
      />

      {/* distant utility pole + substation — region-neutral silhouettes */}
      <g fill={palette.ink} opacity={golden ? 0.75 : 1}>
        <path d={UTILITY_POLE.shaft} />
        {UTILITY_POLE.crossArms.map((arm, i) => (
          <path key={`arm-${i}`} d={arm} />
        ))}
        {SUBSTATION.shapes.map((shape, i) => (
          <path key={`sub-${i}`} d={shape} />
        ))}
      </g>
      {!golden ? (
        <path
          d="M 366 636 Q 700 700 1030 690"
          stroke={palette.ink}
          strokeWidth="2.5"
          fill="none"
          opacity="0.8"
        />
      ) : null}

      {/* atmospheric haze band (golden hour only) */}
      {golden ? <rect x="0" y="640" width={VIEWBOX.w} height="180" fill="url(#haze)" /> : null}

      {/* house body — modest gable, region-neutral modern (brief D4) */}
      <polygon points={HOUSE.roof.map(([x, y]) => `${x},${y}`).join(" ")} fill={palette.ink} />
      <rect
        x={HOUSE.facade.x}
        y={HOUSE.facade.y}
        width={HOUSE.facade.w}
        height={HOUSE.facade.h}
        fill={palette.ink}
      />
      {/* rim light on the sun-facing edges */}
      <path
        d={`M ${HOUSE.roof[0][0]} ${HOUSE.roof[0][1]} L ${HOUSE.roof[1][0]} ${HOUSE.roof[1][1]}`}
        stroke={golden ? palette.sunBodyFrom : palette.siliconEdge}
        strokeOpacity={golden ? 0.35 : 0.14}
        strokeWidth="2"
        fill="none"
      />
      <path
        d={`M ${HOUSE.facade.x} ${HOUSE.facade.y} L ${HOUSE.facade.x} ${HORIZON_Y}`}
        stroke={golden ? palette.sunBodyFrom : palette.siliconEdge}
        strokeOpacity={golden ? 0.18 : 0.08}
        strokeWidth="2"
        fill="none"
      />

      {/* panel array */}
      <polygon
        points={PANEL_ARRAY_POLY}
        fill={golden ? "url(#array-base)" : palette.ink}
      />
      {PANEL_CELLS.map((cell, i) => (
        <polygon
          key={`cell-${i}`}
          points={cell.points}
          fill={golden ? "url(#cell-golden)" : palette.ink}
          stroke={palette.siliconEdge}
          strokeOpacity={golden ? 0.1 : 0.06}
          strokeWidth="1.5"
        />
      ))}
      {golden ? (
        <polygon points={PANEL_ARRAY_POLY} fill="url(#mirror-streak)" opacity="0.14" />
      ) : null}

      {/* windows — dark until the stage-2 dusk payoff */}
      {HOUSE.windows.map((win) =>
        windowsDark ? (
          <rect
            key={win.id}
            x={win.x}
            y={win.y}
            width={win.w}
            height={win.h}
            fill={palette.ink}
            stroke={palette.siliconEdge}
            strokeOpacity="0.12"
            strokeWidth="1.5"
          />
        ) : (
          <g key={win.id}>
            <ellipse
              cx={win.x + win.w / 2}
              cy={win.y + win.h / 2}
              rx={win.w * 1.8}
              ry={win.h * 1.8}
              fill="url(#window-bloom)"
            />
            <rect
              x={win.x}
              y={win.y}
              width={win.w}
              height={win.h}
              fill={palette.windowLight}
              opacity="0.92"
            />
            <rect
              x={win.x + win.w * 0.46}
              y={win.y}
              width="2"
              height={win.h}
              fill={palette.ink}
              opacity="0.5"
            />
          </g>
        ),
      )}

      {/* foreground bushes — pure silhouette */}
      <ellipse cx="1050" cy="806" rx="130" ry="26" fill={palette.ink} />
      <ellipse cx="1900" cy="812" rx="180" ry="30" fill={palette.ink} />
      <ellipse cx="520" cy="850" rx="220" ry="34" fill={palette.ink} opacity="0.9" />
    </svg>
  );
};

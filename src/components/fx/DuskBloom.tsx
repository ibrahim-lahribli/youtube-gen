// The S7→S8 dissolve's incoming light: the amber wave's glow resolving into
// lit house windows rising inside S7's own tail. Self-contained so the
// protected S8/HouseExterior artwork is untouched — but it rhymes with S8 by
// GEOMETRY, not just palette: each window rect is HOUSE.windows projected
// through S8's opening camera pose, so the light lands exactly where the
// cutaway's window frames sit at the cut frame.
//
// Recorded conflict (owner-approved 2026-12-27): the storyboard says the wave
// "becomes the light spilling out of the house's windows in S8", while P1's
// protected schedule holds the exterior windows dark until the 2076 payoff.
// Resolution: the dissolve light lands on the real window positions, then
// "goes inside" for the stage-1 circuit story; the 1890–2076 window-dark gap
// stays by design.

import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";
import { HOUSE } from "../house/geometry";

// S8's first-frame pose (Scene8.frameToPose at local 0): scale 2.6, ty +90,
// origin at the facade target 78.4 % / 65.8 % (house/geometry CAMERA_TARGETS).
// CameraRig maps a content point p to o + s·(p − o) + t.
const POSE = { scale: 2.6, ox: 0.784 * WIDTH, oy: 0.658 * HEIGHT, ty: 90 } as const;

const projected = HOUSE.windows.map((win) => ({
  id: win.id,
  x: POSE.ox + POSE.scale * (win.x - POSE.ox),
  y: POSE.oy + POSE.scale * (win.y - POSE.oy) + POSE.ty,
  w: win.w * POSE.scale,
  h: win.h * POSE.scale,
}));

export const DuskBloom: React.FC<{
  readonly intensity: number; // 0–0.9
  readonly lift: number; // 0–1 whole-frame warm lift
}> = ({ intensity, lift }) => (
  <>
    {intensity > 0 ? (
      <div style={{ position: "absolute", inset: 0, opacity: intensity }}>
        <svg
          width={WIDTH}
          height={HEIGHT}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{ position: "absolute", inset: 0 }}
        >
          <defs>
            <radialGradient id="s7-dusk-halo">
              <stop offset="0" stopColor={palette.windowLight} stopOpacity="0.5" />
              <stop offset="0.55" stopColor={palette.acAmber} stopOpacity="0.18" />
              <stop offset="1" stopColor={palette.acAmber} stopOpacity="0" />
            </radialGradient>
          </defs>
          {projected.map((win) => (
            <g key={`dusk-${win.id}`}>
              <ellipse
                cx={win.x + win.w / 2}
                cy={win.y + win.h / 2}
                rx={win.w * 1.8}
                ry={win.h * 1.8}
                fill="url(#s7-dusk-halo)"
              />
              <rect x={win.x} y={win.y} width={win.w} height={win.h} fill={palette.windowLight} opacity={0.92} />
              <rect
                x={win.x + win.w * 0.46}
                y={win.y}
                width={2 * POSE.scale}
                height={win.h}
                fill={palette.ink}
                opacity={0.5}
              />
            </g>
          ))}
        </svg>
      </div>
    ) : null}
    {lift > 0 ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: palette.sunCore,
          opacity: 0.12 * lift,
        }}
      />
    ) : null}
  </>
);

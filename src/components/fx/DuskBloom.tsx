// The S7→S8 dissolve's incoming light: dusk window glow rising inside S7's
// own tail — the wave becoming light in the house. Self-contained so the
// protected S8/HouseExterior artwork is untouched; it rhymes with S8 by
// palette, not by shared DOM.

import { palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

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
            <radialGradient id="s7-dusk-bloom">
              <stop offset="0" stopColor={palette.windowLight} stopOpacity="0.5" />
              <stop offset="0.55" stopColor={palette.acAmber} stopOpacity="0.18" />
              <stop offset="1" stopColor={palette.acAmber} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={1380} cy={560} rx={200} ry={150} fill="url(#s7-dusk-bloom)" />
          <ellipse cx={1600} cy={640} rx={230} ry={170} fill="url(#s7-dusk-bloom)" />
          <ellipse cx={1800} cy={520} rx={180} ry={140} fill="url(#s7-dusk-bloom)" />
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

// ART-4 — the one electron design for the whole film (S3, S4, S5, S7).
// Same component, same radius at every scale. The trail samples the caller's
// pure positionAt() over past frames; hole = the unlabelled amber outline
// partner (appears in S4 only, continuity notes).

import { useCurrentFrame } from "remotion";
import { electron, palette } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export type ChargeKind = "electron" | "hole";

export const Electron: React.FC<{
  readonly positionAt: (frame: number) => readonly [number, number];
  readonly kind?: ChargeKind;
  readonly opacity?: number;
}> = ({ positionAt, kind = "electron", opacity = 1 }) => {
  const frame = useCurrentFrame();
  const [x, y] = positionAt(frame);
  const trailLength = kind === "electron" ? electron.trailFrames[1] : electron.trailFrames[0];
  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}
    >
      {kind === "electron"
        ? Array.from({ length: trailLength }, (_, i) => {
            const [px, py] = positionAt(frame - (i + 1));
            return (
              <circle
                key={i}
                cx={px}
                cy={py}
                r={electron.radius * (1 - i / (trailLength + 2))}
                fill={electron.glow}
                opacity={0.35 * (1 - i / trailLength)}
              />
            );
          })
        : null}
      {kind === "electron" ? (
        <circle cx={x} cy={y} r={electron.radius} fill={electron.fill} />
      ) : (
        <circle
          cx={x}
          cy={y}
          r={electron.radius}
          fill="none"
          stroke={palette.photonAmber}
          strokeWidth={2}
        />
      )}
    </svg>
  );
};

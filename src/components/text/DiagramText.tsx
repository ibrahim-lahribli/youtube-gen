// Diagram annotation text — same typography as labels, but placed anywhere
// on the diagram (not the film's lower-third anchor). Optional fade-out
// (S6 label crossfade, one group on screen at a time) and a 2 px leader
// line tying the label to its diagram element.

import { interpolate, useCurrentFrame } from "remotion";
import { motion, palette, type } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";

export const DiagramText: React.FC<{
  readonly text: string;
  readonly from: number; // scene-local
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly anchor?: "start" | "middle" | "end";
  readonly fadeOutFrom?: number; // scene-local frame the fade-out begins
  readonly fadeOutFrames?: number; // default motion.labelFadeOutFrames
  readonly leaderTo?: { readonly x: number; readonly y: number }; // leader target
}> = ({
  text,
  from,
  x,
  y,
  size,
  anchor = "start",
  fadeOutFrom,
  fadeOutFrames = motion.labelFadeOutFrames,
  leaderTo,
}) => {
  const frame = useCurrentFrame();
  const fadeOut =
    fadeOutFrom === undefined
      ? 1
      : interpolate(frame, [fadeOutFrom, fadeOutFrom + fadeOutFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const opacity =
    interpolate(frame, [from, from + motion.labelFadeInFrames[0]], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    fadeOut *
    type.paperOpacity;
  const leaderStart =
    leaderTo === undefined
      ? undefined
      : {
          x: anchor === "end" ? x - 10 : anchor === "middle" ? x : x + 10,
          y: leaderTo.y < y ? y - 6 : y + size + 6,
        };
  return (
    <>
      {leaderTo !== undefined && leaderStart !== undefined ? (
        <svg
          width={WIDTH}
          height={HEIGHT}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}
        >
          <line
            x1={leaderStart.x}
            y1={leaderStart.y}
            x2={leaderTo.x}
            y2={leaderTo.y}
            stroke={palette.siliconEdge}
            strokeWidth={2}
          />
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          opacity,
          fontFamily: type.labelFamily,
          fontSize: size,
          letterSpacing: type.labelTracking,
          color: palette.paperText,
          translate: anchor === "middle" ? "-50% 0" : anchor === "end" ? "-100% 0" : undefined,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </>
  );
};

// Diagram annotation text — same typography as labels, but placed anywhere
// on the diagram (not the film's lower-third anchor).

import { interpolate, useCurrentFrame } from "remotion";
import { motion, palette, type } from "../../tokens";

export const DiagramText: React.FC<{
  readonly text: string;
  readonly from: number; // scene-local
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly anchor?: "start" | "middle" | "end";
}> = ({ text, from, x, y, size, anchor = "start" }) => {
  const frame = useCurrentFrame();
  const opacity =
    interpolate(frame, [from, from + motion.labelFadeInFrames[0]], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) * type.paperOpacity;
  return (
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
  );
};

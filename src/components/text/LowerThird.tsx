// ART-16 (partial) — the film's lower-left label anchor (TOK-4 safe area),
// fading in over a token-sized window. First real user in P1 is the S1
// headline; P4 swaps in the Newsreader files without touching this component.

import { interpolate, useCurrentFrame } from "remotion";
import { motion, palette, safe, type } from "../../tokens";

export const LowerThird: React.FC<{
  readonly text: string;
  readonly from: number; // scene-local frame the fade begins
  readonly fadeInFrames: number;
  readonly size?: number; // default: headline; labels use type.sizes.label/supporting
  readonly family?: "display" | "label"; // default: display (headline)
  readonly holdFrames?: number; // if set, fade out after this hold (labels)
  readonly supportLine?: boolean; // second stacked line under the label group
}> = ({ text, from, fadeInFrames, size, family = "display", holdFrames, supportLine = false }) => {
  const frame = useCurrentFrame();
  const fadeOut =
    holdFrames === undefined
      ? 1
      : interpolate(
          frame,
          [from + fadeInFrames + holdFrames, from + fadeInFrames + holdFrames + motion.labelFadeOutFrames],
          [1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
  const opacity =
    interpolate(frame, [from, from + fadeInFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    fadeOut *
    type.paperOpacity;
  return (
    <div
      style={{
        position: "absolute",
        left: safe.side,
        bottom: supportLine ? safe.topBottom + 56 : safe.topBottom,
        maxWidth: 1920 - safe.side * 2,
        opacity,
        fontFamily: family === "label" ? type.labelFamily : type.displayFamily,
        fontSize: size ?? type.sizes.headline,
        fontWeight: 600,
        lineHeight: 1.1,
        letterSpacing: family === "label" ? type.labelTracking : undefined,
        color: palette.paperText,
      }}
    >
      {text}
    </div>
  );
};

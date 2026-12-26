// ART-16 (partial) — the film's lower-left label anchor (TOK-4 safe area),
// fading in over a token-sized window. First real user in P1 is the S1
// headline; P4 swaps in the Newsreader files without touching this component.

import { interpolate, useCurrentFrame } from "remotion";
import { palette, safe, type } from "../../tokens";

export const LowerThird: React.FC<{
  readonly text: string;
  readonly from: number; // scene-local frame the fade begins
  readonly fadeInFrames: number;
}> = ({ text, from, fadeInFrames }) => {
  const frame = useCurrentFrame();
  const opacity =
    interpolate(frame, [from, from + fadeInFrames], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) * type.paperOpacity;
  return (
    <div
      style={{
        position: "absolute",
        left: safe.side,
        bottom: safe.topBottom,
        maxWidth: 1920 - safe.side * 2,
        opacity,
        fontFamily: type.displayFamily,
        fontSize: type.sizes.headline,
        fontWeight: 600,
        lineHeight: 1.1,
        color: palette.paperText,
      }}
    >
      {text}
    </div>
  );
};

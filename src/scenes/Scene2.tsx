// S2 — The Semiconductor (7.0–16.0 s, frames 210–480).
// Macro silicon lattice, lateral track right like reading a page, the S1
// cell-boundary graze stating the scale in the first frames, ART-13 origin
// strip from 10.5 s, rack focus softening it at 14.5 s.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { SandIngotWaferCell } from "../components/insets/SandIngotWaferCell";
import { SiliconLattice } from "../components/lattice/SiliconLattice";
import { Vignette } from "../components/fx/Vignette";
import { LowerThird } from "../components/text/LowerThird";
import { SCENES, S2_MOTION, ease, motion, palette, sceneLocal, type } from "../tokens";

const S2 = SCENES[1];
const L = (absoluteFrame: number): number => sceneLocal(S2, absoluteFrame);

const triangle = (t: number): number => (t < 0.5 ? t * 2 : 2 - t * 2);

// Steady slow slide: ~4.2 px/frame on the front plane, eased only at the ends.
const scrollX = (f: number): number =>
  interpolate(f, [0, S2.durationInFrames], [0, 4.2 * S2.durationInFrames], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });

const frameToPose = (f: number): CameraPose => ({
  // S1→S2 handoff: settle from the dive magnification, lower origin so the
  // cell-boundary gap grazes across the bottom edge over frames 210–219.
  scale: interpolate(f, [0, L(S2_MOTION.grazeTo)], [1.32, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  }),
  tx: 0,
  ty: interpolate(f, [0, L(S2_MOTION.grazeTo)], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  }),
  origin: "50% 92%",
});

const S2Stage: React.FC = () => {
  const f = useCurrentFrame();
  const grazeEnd = L(S2_MOTION.grazeTo);
  const rack = L(S2_MOTION.rackFocus);
  return (
    <>
      <CameraRig frameToPose={frameToPose} breathing={false}>
        <SiliconLattice
          scrollX={scrollX(f)}
          shimmer={triangle((f % 96) / 96)}
          boundaryGapX={640}
          boundaryGapOpacity={interpolate(f, [0, grazeEnd], [0.85, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
      </CameraRig>
      <SandIngotWaferCell
        from={L(S2_MOTION.insetFrom)}
        captionFrom={L(S2_MOTION.insetCaption)}
        softness={interpolate(f, [rack, rack + 20], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: ease.inOutSoft,
        })}
      />
      <LowerThird
        text="SEMICONDUCTOR"
        from={L(S2_MOTION.label)}
        fadeInFrames={motion.labelFadeInFrames[0]}
        size={type.sizes.label}
        family="label"
        supportLine
      />
      <LowerThird
        text="conducts only when energy is added"
        from={L(S2_MOTION.supporting)}
        fadeInFrames={motion.labelFadeInFrames[1]}
        size={type.sizes.supporting}
        family="label"
      />
    </>
  );
};

export const Scene2: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <S2Stage />
      <Vignette durationInFrames={S2.durationInFrames} />
    </AbsoluteFill>
  );
};

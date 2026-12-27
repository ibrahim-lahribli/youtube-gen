// S3 — Photons Arrive (16.0–27.0 s, frames 480–810).
// Same lattice, now raining light on an irregular rhythm. Three scripted
// outcomes land on the words (reflect ~17.4, transmit ~19.6, absorb ~21.4);
// the first freed electron at 24.2 s; 24.9–27.0 is the cascade bloom — the
// film's longest wordless tail and its signature moment. One label: PHOTONS.
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { Electron } from "../components/mechanism/Electron";
import { PhotonBeam } from "../components/mechanism/PhotonBeam";
import { SiliconLattice } from "../components/lattice/SiliconLattice";
import { Vignette } from "../components/fx/Vignette";
import { LowerThird } from "../components/text/LowerThird";
import {
  SCENES,
  S3_BEATS,
  ease,
  motion,
  palette,
  photon,
  sceneLocal,
  type,
} from "../tokens";
import { FPS, HEIGHT, WIDTH } from "../timeline";

const S3 = SCENES[2];
const L = (absoluteFrame: number): number => sceneLocal(S3, absoluteFrame);
const triangle = (t: number): number => (t < 0.5 ? t * 2 : 2 - t * 2);

// Continues S2's end position so the lattice never jumps under the flash.
const scrollX = (f: number): number =>
  interpolate(f, [0, S3.durationInFrames], [1134, 1134 + 2.2 * S3.durationInFrames]);

// Scripted outcome anchors: fixed screen-space points where the beams land.
const ABSORB_TARGET: readonly [number, number] = [830, 430];
const REFLECT_TARGET: readonly [number, number] = [560, 240];
const TRANSMIT_TARGET: readonly [number, number] = [1120, 520];

// Irregular background rain — seeded random, deterministic per frame.
// Neutral on contact: only the three scripted beams stage an outcome.
// First beam enters at local 0, riding the opening flash (abs 480).
const RAIN = Array.from({ length: 11 }, (_, i) => {
  const r1 = random(`s3-rain-x-${i}`);
  const r2 = random(`s3-rain-y-${i}`);
  let acc = 0;
  for (let k = 0; k < i; k += 1) {
    acc +=
      (photon.arrivalGapSeconds[0] +
        random(`s3-rain-gap-${k}`) *
          (photon.arrivalGapSeconds[1] - photon.arrivalGapSeconds[0])) *
      FPS;
  }
  return {
    from: acc,
    start: [140 + r1 * 1200, -40] as const,
    target: [160 + r1 * 1500, 140 + r2 * 700] as const,
  };
});

// Cascade: a handful, then dozens — release times spread over the tail.
const CASCADE = Array.from({ length: 22 }, (_, i) => ({
  from: L(S3_BEATS.cascadeFrom) + random(`s3-casc-t-${i}`) * 52 + (i < 6 ? 0 : 10),
  base: [150 + random(`s3-casc-x-${i}`) * (WIDTH - 300), 160 + random(`s3-casc-y-${i}`) * (HEIGHT - 320)] as const,
  wobble: random(`s3-casc-w-${i}`),
}));

const frameToPose = (f: number): CameraPose => {
  const zoom = interpolate(f, [0, S3.durationInFrames], [1, 1.06]);
  // S3→S4 match-cut: grab the first freed electron and follow its trail.
  const follow = interpolate(f, [S3.durationInFrames - 24, S3.durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.pushIn,
  });
  return {
    scale: zoom * (1 + follow * 0.55),
    tx: 0,
    ty: -follow * 90,
    origin: `${((ABSORB_TARGET[0] / WIDTH) * 100).toFixed(1)}% ${((ABSORB_TARGET[1] / HEIGHT) * 100).toFixed(1)}%`,
  };
};

// First freed electron: small overshoot then settle — inertia, not a pop.
const firstElectronPos = (f: number): readonly [number, number] => {
  const t = f - L(S3_BEATS.firstElectron);
  if (t < 0) return ABSORB_TARGET;
  const rise = interpolate(t, [0, 20, 34, 60], [0, -64, -50, -96], {
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  return [ABSORB_TARGET[0] + Math.sin(t / 9) * 3, ABSORB_TARGET[1] + rise];
};

const cascadePos = (c: (typeof CASCADE)[number]) => (f: number): readonly [number, number] => {
  const t = f - c.from;
  if (t < 0) return c.base;
  return [c.base[0] + Math.sin(t / (6 + c.wobble * 4)) * (2 + c.wobble * 3), c.base[1] - t * (0.5 + c.wobble * 0.5)];
};

const S3Stage: React.FC = () => {
  const f = useCurrentFrame();
  const flashOpacity = interpolate(
    f,
    [0, 1, 2, 3],
    [0.85, 0.85, 0.4, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <>
      <CameraRig frameToPose={frameToPose} breathing={false}>
        <SiliconLattice scrollX={scrollX(f)} shimmer={triangle((f % 110) / 110)} />
        {RAIN.map((r, i) => (
          <PhotonBeam
            key={i}
            mode="neutral"
            from={r.from}
            travelFrames={16}
            start={r.start}
            target={r.target}
            exit={[0, 0]}
          />
        ))}
        <PhotonBeam mode="reflect" from={L(S3_BEATS.reflect) - 14} travelFrames={14} start={[REFLECT_TARGET[0] - 260, -40]} target={REFLECT_TARGET} exit={[REFLECT_TARGET[0] + 220, 40]} />
        <PhotonBeam mode="transmit" from={L(S3_BEATS.transmit) - 16} travelFrames={16} start={[TRANSMIT_TARGET[0] - 200, -40]} target={TRANSMIT_TARGET} exit={[TRANSMIT_TARGET[0] + 40, TRANSMIT_TARGET[1] + 240]} />
        <PhotonBeam mode="absorb" from={L(S3_BEATS.absorb) - 16} travelFrames={16} start={[ABSORB_TARGET[0] - 240, -40]} target={ABSORB_TARGET} exit={[0, 0]} />
        {CASCADE.filter((c) => f >= c.from).map((c, i) => (
          <Electron key={i} positionAt={cascadePos(c)} />
        ))}
        {f >= L(S3_BEATS.firstElectron) ? <Electron positionAt={firstElectronPos} /> : null}
      </CameraRig>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: palette.sunCore,
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />
      <LowerThird
        text="PHOTONS"
        from={L(S3_BEATS.photonsLabel)}
        fadeInFrames={motion.labelFadeInFrames[0]}
        size={type.sizes.supporting}
        family="label"
        holdFrames={L(S3_BEATS.photonsOut) - L(S3_BEATS.photonsLabel) - motion.labelFadeInFrames[0] - motion.labelFadeOutFrames}
      />
    </>
  );
};

export const Scene3: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <S3Stage />
      <Vignette durationInFrames={S3.durationInFrames} />
    </AbsoluteFill>
  );
};

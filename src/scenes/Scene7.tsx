// S7 — DC becomes AC (55.0–63.0 s, frames 1650–1890).
// The hero graphic of the film: dead-centred and symmetric, the only
// locked-off scene. Flat cyan DC enters the inverter from the left; a warm
// amber sine strokes out to the right — about 3.5 illustrative cycles by
// 60.5 s, never a frequency claim. Beneath it the same TOK-7 electrons
// shuffle back and forth at the wave's drawn period. The switch-on and its
// 6-frame pulse live here (S6 ends with the LED dark at 1649). From 60.5 s
// a 12 % push-in on a crest runs straight through the S7→S8 dissolve,
// which is authored inside this scene's tail.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { DiagramText } from "../components/text/DiagramText";
import { DuskBloom } from "../components/fx/DuskBloom";
import { ElectronShuffleStrip } from "../components/mechanism/ElectronShuffleStrip";
import { InverterBox, LedPulse, LED_INSET } from "../components/inverter/InverterBox";
import { WaveformAc } from "../components/waveform/WaveformAc";
import { WaveformAxis } from "../components/waveform/WaveformAxis";
import { WaveformDc } from "../components/waveform/WaveformDc";
import { Vignette } from "../components/fx/Vignette";
import { SCENES, S7_BEATS, S7_DISSOLVE, ease, palette, sceneLocal, type } from "../tokens";
import { HEIGHT, WIDTH } from "../timeline";

const S7 = SCENES[6];
const L = (absoluteFrame: number): number => sceneLocal(S7, absoluteFrame);

const ZERO_Y = 540;
const DC = { x0: 140, x1: 870 };
const BOX = { x: 870, y: 440, w: 160, h: 200 };
// 742 px span at the drawn rate gives exactly S7_BEATS.periodFrames per
// cycle — wave and shuffle strip read as one idea.
const AC = { x0: 1050, x1: 1792, periodPx: 210, ampPx: 120 };
const STRIP = { y: 680, spacingPx: 150, ampPx: 26 };
const DRAW_FRAMES = S7_BEATS.drawTo - S7_BEATS.drawFrom;
const FRONT_SPEED = (AC.x1 - AC.x0) / DRAW_FRAMES; // px per frame of reveal
const CREST = { x: AC.x0 + AC.periodPx / 4 + 3 * AC.periodPx, y: ZERO_Y - AC.ampPx };

const frameToPose = (f: number): CameraPose => {
  // Slow in/out — the brief reserves acceleration for the S1 dive. The 12 %
  // push is a designed move, not drift: its far-corner rate (mean 77.7 px/s,
  // peak 191.6 px x 2.224 / 2.467 s = 172.8 px/s) sits above the 6 %/s
  // cameraDriftPerSecond bound, which governs translation/ambient motion
  // (precedent: the approved S8 crane-back and S3 match-cut).
  const push = interpolate(f, [L(S7_BEATS.pushFrom), S7.durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  return {
    scale: 1 + S7_BEATS.pushAmount * push,
    tx: 0,
    ty: 0,
    origin: `${((CREST.x / WIDTH) * 100).toFixed(1)}% ${((CREST.y / HEIGHT) * 100).toFixed(1)}%`,
  };
};

const revealAt = (frame: number): number =>
  Math.max(0, Math.min(1, (frame - L(S7_BEATS.drawFrom)) / DRAW_FRAMES));

const S7Stage: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = interpolate(f, [0, S7_BEATS.pulseFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  });
  const acReveal = revealAt(f);
  // The film's only true dissolve, authored entirely in this tail: the wave
  // slides out right and becomes dusk window light coming up. Cyan is fully
  // gone by local 225 (absolute 1875) — nothing cool survives past 1890.
  const dFrom = L(S7_DISSOLVE.from);
  const dEnd = S7.durationInFrames - 1;
  const dissolve = interpolate(f, [dFrom, dEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const structureOut = 1 - interpolate(f, [dFrom, dFrom + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const labelOut = 1 - interpolate(f, [dFrom, dFrom + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 380 px carries the wave's right end (1792) past the frame edge (2172)
  // while it fades — the storyboard's "flows out of the frame's right edge".
  const slideX = 380 * ease.inOutSoft(dissolve);
  const bloom = interpolate(f, [dFrom + 15, dEnd], [0, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lift = interpolate(f, [dEnd - 15, dEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <CameraRig frameToPose={frameToPose} breathing={false}>
        <div style={{ position: "absolute", inset: 0, opacity: structureOut }}>
          <WaveformAxis x0={AC.x0} x1={AC.x1} zeroY={ZERO_Y} reveal={1} />
          <WaveformDc x0={DC.x0} x1={DC.x1} y={ZERO_Y} reveal={1} />
          <svg
            width={WIDTH}
            height={HEIGHT}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            {/* short conduit between the box and the empty axis */}
            <line x1={BOX.x + BOX.w} y1={ZERO_Y} x2={AC.x0} y2={ZERO_Y} stroke={palette.siliconEdge} strokeWidth={5} />
            <InverterBox x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} ledOn={1} />
          </svg>
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 1 - dissolve,
            translate: `${slideX.toFixed(1)}px 0px`,
          }}
        >
          <WaveformAc
            x0={AC.x0}
            x1={AC.x1}
            zeroY={ZERO_Y}
            ampPx={AC.ampPx}
            periodPx={AC.periodPx}
            reveal={acReveal}
            clipId="s7-ac-reveal"
          />
          <ElectronShuffleStrip
            x0={AC.x0}
            x1={AC.x1}
            y={STRIP.y}
            spacingPx={STRIP.spacingPx}
            periodFrames={S7_BEATS.periodFrames}
            amplitudePx={STRIP.ampPx}
            phaseAtX={(baseX) => L(S7_BEATS.drawFrom) + (baseX - AC.x0) / FRONT_SPEED}
            revealXAt={(fr) => AC.x0 + (AC.x1 - AC.x0) * revealAt(fr)}
          />
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: labelOut }}>
          <DiagramText text="DC" from={L(S7_BEATS.labelDc)} x={(DC.x0 + DC.x1) / 2} y={470} size={type.sizes.label} anchor="middle" />
          <DiagramText text="AC" from={L(S7_BEATS.labelAc)} x={(AC.x0 + AC.x1) / 2} y={330} size={type.sizes.label} anchor="middle" />
        </div>
        <DiagramText
          text="alternating current"
          from={L(S7_BEATS.supporting)}
          x={(AC.x0 + AC.x1) / 2}
          y={750}
          size={type.sizes.supporting}
          anchor="middle"
          fadeOutFrom={L(S7_BEATS.supportingOutFrom)}
        />
      </CameraRig>
      <DuskBloom intensity={bloom} lift={lift} />
      {/* the pulse washes out from the LED itself, not the box centre */}
      {pulse < 1 ? <LedPulse cx={BOX.x + LED_INSET.dx} cy={BOX.y + BOX.h + LED_INSET.dy} progress={pulse} /> : null}
    </>
  );
};

export const Scene7: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <S7Stage />
      <Vignette durationInFrames={S7.durationInFrames} />
    </AbsoluteFill>
  );
};

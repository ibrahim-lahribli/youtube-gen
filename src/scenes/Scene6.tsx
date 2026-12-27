// S6 — The Mismatch (45.0–55.0 s, frames 1350–1650).
// A warm lived-in interior; the mismatch is stated electrically: two supply
// shapes on one shared zero axis. Slow lateral dolly settles before the 1.5 s
// absolutely-still hold, then a 30-frame rack focus moves from the traces to
// the grey box outside the window — unlabelled mystery until 51.4 s.
// No outlet, plug or adapter geometry anywhere (brief D4). Ends at 1649;
// 1650 is the hard cut where the inverter switches on (authored in S7).
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ROOM } from "../components/room/geometry";
import { RoomInteriorBack, RoomInteriorFront } from "../components/room/RoomInterior";
import { InverterBox } from "../components/inverter/InverterBox";
import { DiagramText } from "../components/text/DiagramText";
import { WaveformAc } from "../components/waveform/WaveformAc";
import { WaveformAxis } from "../components/waveform/WaveformAxis";
import { WaveformDc } from "../components/waveform/WaveformDc";
import { Vignette } from "../components/fx/Vignette";
import { SCENES, S6_BEATS, ease, palette, safe, sceneLocal, type } from "../tokens";
import { HEIGHT } from "../timeline";

const S6 = SCENES[5];
const L = (absoluteFrame: number): number => sceneLocal(S6, absoluteFrame);

// The dolly is content scroll, not camera tx, so the 480 px room reserve is
// never exposed. Peak rate (verified numerically, .review/p3-fix/dolly-peak):
// 210 px x easing peak slope 1.308 / 4.5 s = 61.0 px/s = 5.65 %/s of frame
// height — inside motion.cameraDriftPerSecond (6 %/s). Mean is 4.3 %/s.
const DOLLY_PX = 210;
const EASE_DOLLY = Easing.bezier(0.35, 0.15, 0.65, 0.85);

const AXIS = ROOM.axis;
const AC_PERIOD_PX = 470; // ~2 illustrative cycles across the axis
const AC_AMP_PX = 90;

const dollyX = (f: number): number =>
  interpolate(f, [L(S6_BEATS.dollyFrom), L(S6_BEATS.dollySettle)], [0, -DOLLY_PX], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_DOLLY,
  });

const stroke = (f: number, from: number): number =>
  interpolate(f, [L(from), L(from) + S6_BEATS.strokeFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });

const layerStyle = (dx: number, blurPx: number): React.CSSProperties => ({
  position: "absolute",
  inset: 0,
  translate: `${dx}px 0px`,
  filter: `blur(${blurPx.toFixed(2)}px)`,
});

const S6Stage: React.FC = () => {
  const f = useCurrentFrame();
  const dx = dollyX(f);
  const rack = interpolate(f, [L(S6_BEATS.rackFrom), L(S6_BEATS.rackTo)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  const boxRight = ROOM.inverter.x + ROOM.inverter.w + dx;
  return (
    <>
      {/* depth 1: wall, window, exterior conduit — always a touch soft */}
      <div style={layerStyle(dx, 1.5)}>
        <RoomInteriorBack />
      </div>
      {/* depth 2: the grey box outside — racks IN over 50.6–51.6 s */}
      <div style={layerStyle(dx, (1 - rack) * 3)}>
        <svg viewBox={`0 0 ${ROOM.viewW} ${HEIGHT}`} style={{ position: "absolute", inset: 0, width: ROOM.viewW, height: HEIGHT }}>
          <InverterBox x={ROOM.inverter.x} y={ROOM.inverter.y} w={ROOM.inverter.w} h={ROOM.inverter.h} ledOn={0} />
        </svg>
      </div>
      {/* depth 3: furniture, lamp, shaft + dust — racks further OUT */}
      <div style={layerStyle(dx, 2 + rack * 2)}>
        <RoomInteriorFront />
      </div>
      {/* the electrical overlay: one axis, two supply shapes — racks OUT last */}
      <div style={layerStyle(dx, rack * 4)}>
        <WaveformAxis x0={AXIS.x0} x1={AXIS.x1} zeroY={AXIS.zeroY} reveal={stroke(f, S6_BEATS.axis)} />
        <WaveformDc x0={AXIS.x0} x1={AXIS.x1} y={AXIS.zeroY} reveal={stroke(f, S6_BEATS.dcFrom)} withArrowHead />
        <WaveformAc
          x0={AXIS.x0}
          x1={AXIS.x1}
          zeroY={AXIS.zeroY}
          ampPx={AC_AMP_PX}
          periodPx={AC_PERIOD_PX}
          reveal={stroke(f, S6_BEATS.acFrom)}
          clipId="s6-ac-reveal"
        />
      </div>
      {/* labels: screen-anchored, leaders welded to the moving diagram */}
      {/* labels: screen-anchored, leaders welded to the moving diagram.
          DC finishes its 8-frame fade-out exactly at the 50.0 s crossfade
          frame, then AC fades in — only one label group is ever visible. */}
      <DiagramText
        text="from the panels: DC"
        from={L(S6_BEATS.labelDc)}
        x={safe.side}
        y={866}
        size={type.sizes.supporting}
        fadeOutFrom={L(S6_BEATS.labelCrossfade - S6_BEATS.labelFadeOut)}
        fadeOutFrames={S6_BEATS.labelFadeOut}
        leaderTo={{ x: AXIS.x0 + 300 + dx, y: AXIS.zeroY + 10 }}
      />
      <DiagramText
        text="the house is fed: AC"
        from={L(S6_BEATS.labelCrossfade)}
        x={safe.side}
        y={866}
        size={type.sizes.supporting}
        leaderTo={{ x: AXIS.x0 + 620 + dx, y: AXIS.zeroY - AC_AMP_PX + 10 }}
      />
      <DiagramText
        text="INVERTER"
        from={L(S6_BEATS.labelInverter)}
        x={boxRight + 40}
        y={ROOM.inverter.y + 10}
        size={type.sizes.label}
        leaderTo={{ x: boxRight, y: ROOM.inverter.y + 60 }}
      />
    </>
  );
};

export const Scene6: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <S6Stage />
      <Vignette durationInFrames={S6.durationInFrames} />
    </AbsoluteFill>
  );
};

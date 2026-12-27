// S4 — One Way Only (27.0–36.0 s, frames 810–1080).
// The P2 gate lives here: pair struck → the two halves pulled apart to
// opposite faces by the STATIC band → collected at the contacts → loop
// closed. No gate, no bounce, no moving band. Four wordless beats; the only
// text is the two diagram annotations the storyboard names.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { BatteryGhost } from "../components/insets/BatteryGhost";
import { CellCrossSection, FRONT_TARGET_Y, BACK_TARGET_Y, BAND_CENTER, BAND_TOP, CELL, TERMINALS } from "../components/mechanism/CellCrossSection";
import { ContactGrid } from "../components/mechanism/ContactGrid";
import { Electron } from "../components/mechanism/Electron";
import { Vignette } from "../components/fx/Vignette";
import { SCENES, S4_BEATS, cell, ease, motion, palette, sceneLocal, type } from "../tokens";
import { HEIGHT, WIDTH } from "../timeline";

const S4 = SCENES[3];
const L = (absoluteFrame: number): number => sceneLocal(S4, absoluteFrame);

const SEPARATION = L(S4_BEATS.separationFrom); // 72
const COLLECTION = L(S4_BEATS.collectionFrom); // 156
const EXTERNAL = L(S4_BEATS.externalFrom); // 228
const SPLIT = L(S4_BEATS.splitZ); // 30

// Uneven strike rhythm near the band, deterministic.
const PAIRS: ReadonlyArray<{ x: number; strike: number; drift: number }> = [
  { x: 640, strike: 4, drift: 60 },
  { x: 900, strike: 17, drift: -40 },
  { x: 1160, strike: 31, drift: 40 },
  { x: 780, strike: 45, drift: -60 },
  { x: 1380, strike: 58, drift: 30 },
  { x: 520, strike: 68, drift: 50 },
];

const pairElectron = (p: (typeof PAIRS)[number]) => (f: number): readonly [number, number] => {
  const start = Math.max(p.strike + 12, SEPARATION);
  if (f < start) return [p.x, BAND_CENTER + 8];
  const sep = interpolate(f, [start, start + 64], [0, 1], { extrapolateRight: "clamp", easing: ease.inOutSoft });
  const y = BAND_CENTER + 8 + (FRONT_TARGET_Y - BAND_CENTER - 8) * sep;
  if (f < EXTERNAL) return [p.x + p.drift * sep, y];
  // External circuit: gathered dots leave through the front contact.
  const out = interpolate(f, [EXTERNAL, S4.durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  return [p.x + p.drift + out * (CELL.x1 + 160 - p.x - p.drift), FRONT_TARGET_Y - 18];
};

const pairHole = (p: (typeof PAIRS)[number]) => (f: number): readonly [number, number] => {
  const start = Math.max(p.strike + 12, SEPARATION);
  if (f < start) return [p.x, BAND_CENTER - 8];
  const sep = interpolate(f, [start, start + 64], [0, 1], { extrapolateRight: "clamp", easing: ease.inOutSoft });
  const y = BAND_CENTER - 8 + (BACK_TARGET_Y - BAND_CENTER + 8) * sep;
  if (f < EXTERNAL) return [p.x - p.drift * 0.6, y];
  // The loop closes behind them at the back.
  const out = interpolate(f, [EXTERNAL + 10, S4.durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  return [p.x - p.drift * 0.6 - out * (p.x - CELL.x0 + 140), BACK_TARGET_Y + 18];
};

// Charge density crowding the front / thinning at the back (beat 3).
const CROWD = [
  { x: 700, from: COLLECTION + 4 },
  { x: 1000, from: COLLECTION + 12 },
  { x: 1300, from: COLLECTION + 20 },
];

const frameToPose = (f: number): CameraPose => ({
  scale: interpolate(f, [0, 200], [1, cell.pullBack], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  }),
  tx: 0,
  ty: 0,
  origin: "50% 50%",
});

const DiagramText: React.FC<{
  readonly text: string;
  readonly from: number;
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

const S4Stage: React.FC = () => {
  const f = useCurrentFrame();
  const splitZ = interpolate(f, [SPLIT, SPLIT + 40], [0, cell.zSplit], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  const ignite = interpolate(f, [L(S4_BEATS.ignite), L(S4_BEATS.ignite) + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const termOpacity = interpolate(f, [COLLECTION, COLLECTION + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <CameraRig frameToPose={frameToPose} breathing={false}>
        <CellCrossSection splitZ={splitZ} />
        <ContactGrid ignite={ignite} splitZ={splitZ} glow={ignite > 0.2} />
        {PAIRS.filter((p) => f >= p.strike).map((p, i) => (
          <span key={i}>
            <Electron positionAt={pairElectron(p)} opacity={interpolate(f, [p.strike, p.strike + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
            <Electron kind="hole" positionAt={pairHole(p)} opacity={interpolate(f, [p.strike, p.strike + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
          </span>
        ))}
        {CROWD.filter((c) => f >= c.from).map((c, i) => (
          <Electron key={i} positionAt={() => [c.x, FRONT_TARGET_Y]} opacity={0.9} />
        ))}
        {/* +/− glyphs: graphics, not text */}
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, opacity: termOpacity * type.paperOpacity }}>
          <text x={TERMINALS.plus.x} y={TERMINALS.plus.y + 18} textAnchor="middle" fontFamily={type.labelFamily} fontSize={64} fill={palette.paperText}>+</text>
          <text x={TERMINALS.minus.x} y={TERMINALS.minus.y + 18} textAnchor="middle" fontFamily={type.labelFamily} fontSize={64} fill={palette.paperText}>−</text>
          {/* thin bracket connecting the terminals, behind the VOLTAGE label */}
          <path
            d={`M ${TERMINALS.plus.x - 14} ${TERMINALS.plus.y + 34} L ${TERMINALS.plus.x} ${TERMINALS.plus.y + 44} L ${TERMINALS.plus.x} ${TERMINALS.minus.y - 44} L ${TERMINALS.minus.x - 14} ${TERMINALS.minus.y - 34}`}
            stroke={palette.paperText}
            strokeWidth={2}
            fill="none"
            opacity={interpolate(f, [L(S4_BEATS.voltage), L(S4_BEATS.voltage) + 10], [0, 0.7], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          />
        </svg>
        <BatteryGhost from={L(S4_BEATS.ghostFrom)} />
      </CameraRig>
      <DiagramText text="one direction only" from={L(S4_BEATS.oneDirection)} x={CELL.x0 + 40} y={BAND_TOP - 52} size={type.sizes.supporting} />
      <DiagramText text="VOLTAGE" from={L(S4_BEATS.voltage)} x={TERMINALS.plus.x} y={(TERMINALS.plus.y + TERMINALS.minus.y) / 2 - 24} size={type.sizes.label} anchor="middle" />
    </>
  );
};

export const Scene4: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <S4Stage />
      <Vignette durationInFrames={S4.durationInFrames} />
    </AbsoluteFill>
  );
};

// S5 — Direct Current (36.0–45.0 s, frames 1080–1350).
// Truck right locked to the electron spacing: the dots read as stationary
// while the lattice scrolls beneath — the strongest read for "steady".
// Crane-up from 42.5 s reveals the wire running to a grey box on the wall
// (S6/S7 seed, unexplained). Ends still at 1349; 1350 is a hard cut.
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CameraRig, type CameraPose } from "../components/camera/CameraRig";
import { DiagramText } from "../components/text/DiagramText";
import { Electron } from "../components/mechanism/Electron";
import { SiliconLattice } from "../components/lattice/SiliconLattice";
import { Vignette } from "../components/fx/Vignette";
import { SCENES, S5_MOTION, ease, palette, safe, sceneLocal, type } from "../tokens";
import { HEIGHT, WIDTH } from "../timeline";

const S5 = SCENES[4];
const L = (absoluteFrame: number): number => sceneLocal(S5, absoluteFrame);

const WIRE_Y = 470;
const SPACING = 230; // px between marching electrons
const SCROLL_SPEED = 6; // lattice passes under the stationary dots
// S5 trucks ~3.5 k px, past the S2/S3 reserve; widen the planes so none runs out.
const LATTICE_SCROLL_RESERVE = 3600;

const scrollX = (f: number): number => 1860 + SCROLL_SPEED * f;

const ELECTRON_XS = Array.from({ length: 9 }, (_, i) => 140 + i * SPACING);

const electronPos = (x: number, i: number) => (f: number): readonly [number, number] => [
  x + Math.sin(f / 7 + i) * 2,
  WIRE_Y,
];

const frameToPose = (f: number): CameraPose => {
  const crane = interpolate(f, [L(S5_MOTION.craneFrom), S5.durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  return {
    scale: 1 - 0.18 * crane,
    tx: 0,
    ty: 30 * crane,
    origin: "50% 45%",
  };
};

const S5Stage: React.FC = () => {
  const f = useCurrentFrame();
  const diagram = L(S5_MOTION.diagram);
  const strokeP = interpolate(f, [diagram, diagram + S5_MOTION.diagramStroke], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });
  const dcOpacity = interpolate(f, [L(S5_MOTION.dcAppend), L(S5_MOTION.dcAppend) + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      <CameraRig frameToPose={frameToPose} breathing={false}>
        <SiliconLattice scrollX={scrollX(f)} shimmer={0.5} scrollReserve={LATTICE_SCROLL_RESERVE} />
        <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
          {/* contact fingers feeding one conductor out of frame right */}
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-40 + i * 60} y1={WIRE_Y - 130} x2={-40 + i * 60} y2={WIRE_Y} stroke={palette.electronCyan} strokeWidth={5} opacity={0.75} />
          ))}
          <line x1={-60} y1={WIRE_Y} x2={2050} y2={WIRE_Y} stroke={palette.electronCyan} strokeWidth={8} opacity={0.85} />
          {/* the grey box on the wall — visible only once the crane pulls back */}
          <path d={`M 2050 ${WIRE_Y} L 2050 620 Q 2050 660 2020 660 L 1980 660`} stroke={palette.siliconEdge} strokeWidth={6} fill="none" />
          <rect x={1860} y={430} width={260} height={470} fill={palette.siliconNode} opacity={0.18} />
          <rect x={1900} y={660} width={150} height={190} rx={10} fill={palette.siliconNode} opacity={0.5} stroke={palette.siliconEdge} strokeWidth={3} />
          <rect x={1930} y={700} width={90} height={12} rx={6} fill={palette.siliconEdge} opacity={0.6} />
        </svg>
        {ELECTRON_XS.map((x, i) => (
          <Electron key={i} positionAt={electronPos(x, i)} />
        ))}
      </CameraRig>
      {/* DC micro-diagram, bottom-left: flat line + arrowhead, 4 px, 60 % */}
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, opacity: 0.6 }}>
        <path
          d="M 120 840 L 400 840 L 380 826 M 400 840 L 380 854"
          stroke={palette.electronCyan}
          strokeWidth={4}
          fill="none"
          strokeDasharray={320}
          strokeDashoffset={320 * (1 - strokeP)}
          opacity={interpolate(f, [diagram - 6, diagram + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </svg>
      <DiagramText text="one direction, steady" from={L(S5_MOTION.supporting)} x={120} y={866} size={type.sizes.supporting} />
      <div
        style={{
          position: "absolute",
          left: safe.side,
          bottom: safe.topBottom,
          fontFamily: type.labelFamily,
          fontSize: type.sizes.label,
          fontWeight: 600,
          letterSpacing: type.labelTracking,
          color: palette.paperText,
          opacity: type.paperOpacity,
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            opacity: interpolate(f, [L(S5_MOTION.label), L(S5_MOTION.label) + 8], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          DIRECT CURRENT
        </span>
        <span style={{ opacity: dcOpacity }}> (DC)</span>
      </div>
    </>
  );
};

export const Scene5: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: palette.ink }}>
      <S5Stage />
      <Vignette durationInFrames={S5.durationInFrames} />
    </AbsoluteFill>
  );
};

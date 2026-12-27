// ART-10 — the S6 interior, in two depth layers so Scene6 can rack focus
// between them: Back (wall, window, exterior band, wiring run) and Front
// (counter, fridge, shelf + router, lamp, light shaft with dust). Warm and
// lived-in; the only cool object — the inverter — is composed by the scene
// outside the window. Ambient micro-motion only: fridge glow pulse, router
// blink, dust drift. No outlet face anywhere (brief D4).

import { useCurrentFrame } from "remotion";
import { palette } from "../../tokens";
import { HEIGHT } from "../../timeline";
import { Motes } from "../fx/Motes";
import { ROOM } from "./geometry";

const svgStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  width: ROOM.viewW,
  height: HEIGHT,
};

export const RoomInteriorBack: React.FC = () => (
  <svg viewBox={`0 0 ${ROOM.viewW} ${HEIGHT}`} style={svgStyle}>
    <defs>
      <linearGradient id="room-wall-wash" x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0" stopColor={palette.sunBodyFrom} stopOpacity="0.07" />
        <stop offset="0.55" stopColor={palette.sunBodyFrom} stopOpacity="0.02" />
        <stop offset="1" stopColor={palette.sunBodyFrom} stopOpacity="0" />
      </linearGradient>
      <linearGradient id="room-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={palette.deepBlue} />
        <stop offset="1" stopColor={palette.ink} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={ROOM.viewW} height={ROOM.wallBottom} fill={palette.deepBlue} />
    <rect x={0} y={0} width={ROOM.viewW} height={ROOM.wallBottom} fill="url(#room-wall-wash)" />
    <rect x={0} y={ROOM.wallBottom} width={ROOM.viewW} height={HEIGHT - ROOM.wallBottom} fill="url(#room-floor)" />
    {/* window: dusk exterior band, frame and mullion */}
    <rect x={ROOM.window.x} y={ROOM.window.y} width={ROOM.window.w} height={ROOM.window.h} fill={palette.ink} opacity={0.85} />
    <rect x={ROOM.window.x} y={ROOM.window.y + ROOM.window.h * 0.62} width={ROOM.window.w} height={ROOM.window.h * 0.38} fill={palette.deepBlue} opacity={0.5} />
    <rect
      x={ROOM.window.x}
      y={ROOM.window.y}
      width={ROOM.window.w}
      height={ROOM.window.h}
      fill="none"
      stroke={palette.ink}
      strokeWidth={14}
    />
    <line
      x1={ROOM.window.x + ROOM.window.w / 2}
      y1={ROOM.window.y}
      x2={ROOM.window.x + ROOM.window.w / 2}
      y2={ROOM.window.y + ROOM.window.h}
      stroke={palette.ink}
      strokeWidth={6}
    />
    {/* wall wiring run — the axis the two traces share */}
    <line x1={40} y1={ROOM.wiringY} x2={ROOM.window.x} y2={ROOM.wiringY} stroke={palette.siliconEdge} strokeWidth={3} opacity={0.55} />
    {/* exterior conduit from the wiring run down to the box (behind the inverter layer) */}
    <path
      d={`M ${ROOM.window.x} ${ROOM.wiringY} L ${ROOM.inverter.x + ROOM.inverter.w / 2} ${ROOM.wiringY} L ${ROOM.inverter.x + ROOM.inverter.w / 2} ${ROOM.inverter.y}`}
      stroke={palette.siliconEdge}
      strokeWidth={4}
      fill="none"
      opacity={0.5}
    />
  </svg>
);

export const RoomInteriorFront: React.FC = () => {
  const f = useCurrentFrame();
  const fridgeGlow = 0.5 + 0.5 * Math.sin(f / 38);
  const routerBlink = f % 96 < 4 ? 0.7 : 0.12;
  return (
    <>
      <svg viewBox={`0 0 ${ROOM.viewW} ${HEIGHT}`} style={svgStyle}>
        <defs>
          <radialGradient id="room-lamp-halation">
            <stop offset="0" stopColor={palette.sunBodyFrom} stopOpacity="0.16" />
            <stop offset="1" stopColor={palette.sunBodyFrom} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* light shaft from the window across the floor */}
        <path d={ROOM.shaft} fill={palette.sunBodyFrom} opacity={0.05} />
        {/* counter + fridge */}
        <rect x={ROOM.counter.x} y={ROOM.counter.y} width={ROOM.counter.w} height={ROOM.counter.h} rx={8} fill={palette.siliconNode} opacity={0.35} />
        <rect x={ROOM.fridge.x} y={ROOM.fridge.y} width={ROOM.fridge.w} height={ROOM.fridge.h} rx={14} fill={palette.siliconNode} opacity={0.45} stroke={palette.siliconEdge} strokeWidth={2} />
        <line x1={ROOM.fridge.x + ROOM.fridge.w - 34} y1={ROOM.fridge.y + 60} x2={ROOM.fridge.x + ROOM.fridge.w - 34} y2={ROOM.fridge.y + 220} stroke={palette.siliconEdge} strokeWidth={5} opacity={0.5} />
        <circle cx={ROOM.fridge.x + 35} cy={ROOM.fridge.y + 140} r={5} fill={palette.sunCore} opacity={0.12 + 0.18 * fridgeGlow} />
        {/* shelf + router (blink is a light source, so it may glow) */}
        <rect x={ROOM.shelf.x} y={ROOM.shelf.y} width={ROOM.shelf.w} height={ROOM.shelf.h} rx={4} fill={palette.siliconNode} opacity={0.5} />
        <rect x={ROOM.router.x} y={ROOM.router.y} width={ROOM.router.w} height={ROOM.router.h} rx={6} fill={palette.siliconNode} opacity={0.6} stroke={palette.siliconEdge} strokeWidth={2} />
        <circle cx={ROOM.router.x + 22} cy={ROOM.router.y + ROOM.router.h / 2} r={4} fill={palette.sunCore} opacity={routerBlink} />
        <circle cx={ROOM.router.x + 40} cy={ROOM.router.y + ROOM.router.h / 2} r={4} fill={palette.sunCore} opacity={0.15} />
        {/* floor lamp — the warm heart of the room */}
        <line x1={ROOM.lamp.cx} y1={ROOM.lamp.shadeCy + ROOM.lamp.shadeR * 0.7} x2={ROOM.lamp.cx} y2={ROOM.wallBottom} stroke={palette.siliconNode} strokeWidth={8} opacity={0.6} />
        <circle cx={ROOM.lamp.cx} cy={ROOM.lamp.shadeCy} r={ROOM.lamp.shadeR * 2.4} fill="url(#room-lamp-halation)" />
        <path
          d={`M ${ROOM.lamp.cx - 70} ${ROOM.lamp.shadeCy + 46} L ${ROOM.lamp.cx - 44} ${ROOM.lamp.shadeCy - 46} L ${ROOM.lamp.cx + 44} ${ROOM.lamp.shadeCy - 46} L ${ROOM.lamp.cx + 70} ${ROOM.lamp.shadeCy + 46} Z`}
          fill={palette.sunBodyFrom}
          opacity={0.5}
        />
      </svg>
      <Motes
        count={14}
        seed="s6-shaft-dust"
        viewW={ROOM.viewW}
        region={ROOM.shaftRegion}
      />
    </>
  );
};

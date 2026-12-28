// ART-11 — S8 stage-1 circuit cutaway, drawn over the identical dusk house
// geometry: two rooms, the appliance glyphs, the zone-by-zone illumination
// (fridge 1926 → lights 1962 → grid 1998) and the *possible* surplus path to
// the distant pole. Transient 40 px zone tags dissolve before the beat.
// The whole overlay peels away during the crane-back (craneTo → stage2From)
// so stage 2 is the same exterior, not a second scene.

import { interpolate, useCurrentFrame } from "remotion";
import { halationDefs, halationFill } from "../fx/Halation";
import { CUTAWAY, HORIZON_Y } from "./geometry";
import { S8_ZONES, SCENES, ease, palette, type } from "../../tokens";

const S8 = SCENES[7];
const L = (absolute: number): number => absolute - S8.from;

const zoneOpacity = (frame: number, start: number, peak: number): number =>
  interpolate(frame, [start, start + S8_ZONES.zoneFade], [0, peak], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  });

const tagOpacity = (
  frame: number,
  inFrom: number,
  holdTo: number,
  outTo: number,
): number =>
  interpolate(frame, [inFrom, inFrom + 10, holdTo, outTo], [0, 0.9, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const HouseCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const peelFrom = L(S8_ZONES.stage2From) - 12;
  const peelEnd = L(S8_ZONES.stage2From);
  if (frame >= peelEnd) {
    return null;
  }
  const overlay = interpolate(frame, [peelFrom, peelEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.inOutSoft,
  });

  const fridgeLocal = L(S8_ZONES.fridge);
  const lampLocal = L(S8_ZONES.lamp);
  const gridLocal = L(S8_ZONES.grid);
  const gridDraw = interpolate(frame, [gridLocal, gridLocal + 42], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease.outExpo,
  });

  const kitchen = CUTAWAY.rooms[0];
  const living = CUTAWAY.rooms[1];
  const line = palette.paperText;

  return (
    <svg
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: overlay }}
    >
      {/* TOK-6: the two cores are appliances glowing, so their light should fall
          off from the middle instead of ending at a hard edge. The gradient rides
          on the element opacity, which zoneOpacity holds at zero until each
          schedule frame, so a dark room stays dark and nothing here can light a
          window early. The zone rects and the grid circle stay flat on purpose:
          they are diagrammatic wash, not emitters. */}
      {halationDefs("s8-zone-halo", "edge", palette.windowLight)}
      {/* interior plane — the zones start cold at deepBlue */}
      <rect
        x={kitchen.x - 12}
        y={kitchen.y - 12}
        width={living.x + living.w - kitchen.x + 24}
        height={kitchen.h + 24}
        fill={palette.deepBlue}
        opacity="0.68"
      />

      {/* zone illumination — cold deepBlue warms to window light, 12 frames each */}
      <rect
        x={kitchen.x}
        y={kitchen.y}
        width={kitchen.w}
        height={kitchen.h}
        fill={palette.windowLight}
        opacity={zoneOpacity(frame, fridgeLocal, 0.42)}
      />
      <rect
        x={living.x}
        y={living.y}
        width={living.w}
        height={living.h}
        fill={palette.windowLight}
        opacity={zoneOpacity(frame, lampLocal, 0.42)}
      />
      {/* grid zone: a restrained warm read anchored on the pole crossarm */}
      <circle
        cx={366}
        cy={636}
        r={26}
        fill={palette.windowLight}
        opacity={zoneOpacity(frame, gridLocal, 0.18)}
      />

      {/* room outlines and bus */}
      {CUTAWAY.rooms.map((room) => (
        <rect
          key={room.id}
          x={room.x}
          y={room.y}
          width={room.w}
          height={room.h}
          fill="none"
          stroke={line}
          strokeOpacity="0.35"
          strokeWidth="2"
        />
      ))}

      {/* appliance glyphs — generic silhouettes, region-neutral (brief D4) */}
      <g stroke={line} strokeOpacity="0.5" strokeWidth="2.5" fill="none">
        <rect x={CUTAWAY.fridge.x} y={CUTAWAY.fridge.y} width={CUTAWAY.fridge.w} height={CUTAWAY.fridge.h} />
        <path
          d={`M ${CUTAWAY.fridge.x + CUTAWAY.fridge.w - 12} ${CUTAWAY.fridge.y + 14} L ${CUTAWAY.fridge.x + CUTAWAY.fridge.w - 12} ${CUTAWAY.fridge.y + 44}`}
        />
        <circle cx={CUTAWAY.lamp.cx} cy={CUTAWAY.lamp.cy} r={CUTAWAY.lamp.r} />
        <path d={`M ${CUTAWAY.lamp.cx} ${CUTAWAY.lamp.cy + CUTAWAY.lamp.r} L ${CUTAWAY.lamp.cx} ${living.y + living.h - 14}`} />
        {/* internal feed from the wall run */}
        <path
          d={`M ${kitchen.x + 30} ${kitchen.y + kitchen.h - 18} L ${living.x + living.w - 30} ${living.y + living.h - 18}`}
        />
      </g>
      {/* fridge/lamp warm cores once lit */}
      <rect
        x={CUTAWAY.fridge.x}
        y={CUTAWAY.fridge.y}
        width={CUTAWAY.fridge.w}
        height={CUTAWAY.fridge.h}
        fill={halationFill("s8-zone-halo")}
        opacity={zoneOpacity(frame, fridgeLocal, 0.22)}
      />
      <circle
        cx={CUTAWAY.lamp.cx}
        cy={CUTAWAY.lamp.cy}
        r={CUTAWAY.lamp.r + 10}
        fill={halationFill("s8-zone-halo")}
        opacity={zoneOpacity(frame, lampLocal, 0.25)}
      />

      {/* the possible surplus path: one thin stroke drawn out past the property */}
      <path
        d={CUTAWAY.gridPath}
        stroke={line}
        strokeOpacity={gridLocal <= frame ? 0.5 : 0}
        strokeWidth="3"
        fill="none"
        strokeDasharray={CUTAWAY.gridPathLength}
        strokeDashoffset={CUTAWAY.gridPathLength * gridDraw}
      />

      {/* transient decorative-scale tags — all gone by the beat at 2031 */}
      <g
        fill={palette.paperText}
        fontFamily={type.labelFamily}
        fontSize={type.sizes.decorative}
        style={{ textTransform: "lowercase" }}
      >
        <text x={CUTAWAY.tags.kitchen.x} y={CUTAWAY.tags.kitchen.y} opacity={tagOpacity(frame, fridgeLocal, fridgeLocal + 24, fridgeLocal + 32)}>
          fridge
        </text>
        <text x={CUTAWAY.tags.living.x} y={CUTAWAY.tags.living.y} opacity={tagOpacity(frame, lampLocal, lampLocal + 24, lampLocal + 32)}>
          lights
        </text>
        <text x={CUTAWAY.tags.grid.x} y={CUTAWAY.tags.grid.y} opacity={tagOpacity(frame, gridLocal, gridLocal + 17, gridLocal + 25)}>
          grid
        </text>
      </g>

      {/* ground rule ties the schematic to the property line */}
      <path
        d={`M 0 ${HORIZON_Y} L 1920 ${HORIZON_Y}`}
        stroke={line}
        strokeOpacity="0.12"
        strokeWidth="2"
      />
    </svg>
  );
};

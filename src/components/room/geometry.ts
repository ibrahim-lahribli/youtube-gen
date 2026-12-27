// ART-10 — room layout constants (viewBox 2400×1080: 480 px dolly reserve
// beyond the 1920 frame). Pure data, mirrors house/geometry.ts. Region
// neutrality (brief D4): no outlet face, plug or adapter geometry anywhere —
// the supply traces run along wall wiring and leave through the window.

export const ROOM = {
  viewW: 2400,
  wallBottom: 950,
  wiringY: 452, // wall wiring sits just above the axis line so both read
  fridge: { x: 150, y: 380, w: 220, h: 570 },
  counter: { x: 60, y: 800, w: 460, h: 150 },
  shelf: { x: 600, y: 640, w: 260, h: 14 },
  router: { x: 640, y: 606, w: 160, h: 26 },
  lamp: { cx: 980, shadeCy: 420, shadeR: 90 },
  window: { x: 1450, y: 250, w: 460, h: 310 },
  inverter: { x: 1600, y: 600, w: 150, h: 190 },
  axis: { x0: 140, x1: 1080, zeroY: 470 },
  shaft: "M 1450 300 L 1910 300 L 1500 1080 L 1100 1080 Z",
  shaftRegion: { x0: 1100, y0: 300, x1: 1910, y1: 1000 },
} as const;

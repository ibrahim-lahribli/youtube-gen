// ART-1 shared geometry — the one house used by S1 (golden) and S8 (dusk).
// Every exterior and cutaway shape in both scenes is derived from these
// constants, so the S1↔S8 rhyme is structural: only colour and light change.
// Pure data + pure functions — no remotion imports.

type Pt = readonly [number, number];

export const VIEWBOX = { w: 1920, h: 1080 } as const;
export const HORIZON_Y = 802;
// Sun sits low and off-frame left in S1; rays and warm band originate here.
export const SUN_ORIGIN: Pt = [-150, 585];

export const HOUSE = {
  facade: { x: 1150, y: 620, w: 710, h: HORIZON_Y - 620 },
  roof: [[1118, 628], [1490, 450], [1862, 628]] as const satisfies readonly Pt[],
  windows: [
    { id: "kitchen", x: 1208, y: 662, w: 124, h: 118 },
    { id: "living", x: 1386, y: 662, w: 104, h: 118 },
    { id: "east", x: 1676, y: 668, w: 112, h: 112 },
  ],
} as const;

// The panel plane: a band lying on the sun-facing roof slope, inset slightly
// from the ridge and eave. u runs ridge→eave, v runs slope-top→into-roof.
// All four corners sit inside the roof triangle (1118,628)-(1490,450)-(1862,628).
export const PANEL_PLANE = {
  ridgeFront: [1456, 474] as Pt,
  ridgeBack: [1480, 522] as Pt,
  eaveFront: [1233, 581] as Pt,
  eaveBack: [1257, 627] as Pt,
  cols: 6,
  rows: 2,
  gapU: 0.07,
  gapV: 0.14,
} as const;

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const planePoint = (u: number, v: number): Pt => {
  const rx = lerp(PANEL_PLANE.ridgeFront[0], PANEL_PLANE.ridgeBack[0], v);
  const ry = lerp(PANEL_PLANE.ridgeFront[1], PANEL_PLANE.ridgeBack[1], v);
  const ex = lerp(PANEL_PLANE.eaveFront[0], PANEL_PLANE.eaveBack[0], v);
  const ey = lerp(PANEL_PLANE.eaveFront[1], PANEL_PLANE.eaveBack[1], v);
  return [lerp(rx, ex, u), lerp(ry, ey, u)];
};

const quad = (u0: number, v0: number, u1: number, v1: number): string =>
  [planePoint(u0, v0), planePoint(u1, v0), planePoint(u1, v1), planePoint(u0, v1)]
    .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");

// The full panel array silhouette (the "single black mirror").
export const PANEL_ARRAY_POLY = quad(0, 0, 1, 1);

export type PanelCell = { readonly points: string; readonly cx: number; readonly cy: number };

const buildCells = (): PanelCell[] => {
  const { cols, rows, gapU, gapV } = PANEL_PLANE;
  const cells: PanelCell[] = [];
  for (let c = 0; c < cols; c += 1) {
    const u0 = (c + gapU) / cols;
    const u1 = (c + 1 - gapU) / cols;
    for (let r = 0; r < rows; r += 1) {
      const v0 = (r + gapV) / rows;
      const v1 = (r + 1 - gapV) / rows;
      const mid = planePoint((u0 + u1) / 2, (v0 + v1) / 2);
      cells.push({ points: quad(u0, v0, u1, v1), cx: mid[0], cy: mid[1] });
    }
  }
  return cells;
};

export const PANEL_CELLS = buildCells();

// The cell the S1 dive resolves into (array middle, eave-side row).
export const FOCUS_CELL = PANEL_CELLS[5];

// Camera push-in target: the dive resolves into FOCUS_CELL, so the rig
// origin is that cell's centre as viewBox percentages.
export const CAMERA_TARGETS = {
  panels: {
    origin: `${((FOCUS_CELL.cx / VIEWBOX.w) * 100).toFixed(1)}% ${((FOCUS_CELL.cy / VIEWBOX.h) * 100).toFixed(1)}%`,
  },
  facade: {
    origin: "78.4% 65.8%",
  },
} as const;

// Region-neutral distant utility pole (S8 surplus-path terminus, silhouette only).
export const UTILITY_POLE = {
  x: 358,
  top: 606,
  shaft: "M 352 606 L 364 606 L 362 802 L 354 802 Z",
  crossArms: [
    "M 324 632 L 392 632 L 392 639 L 324 639 Z",
    "M 330 660 L 386 660 L 386 666 L 330 666 Z",
  ],
} as const;

// ART-12 GridLineOut terminus: a restrained distant substation silhouette
// beyond the pole — gantry, two plain boxes, no branding, no wiring detail.
export const SUBSTATION = {
  shapes: [
    "M 176 698 L 184 698 L 184 798 L 176 798 Z",
    "M 288 698 L 296 698 L 296 798 L 288 798 Z",
    "M 168 692 L 304 692 L 304 700 L 168 700 Z",
    "M 196 738 L 240 738 L 240 798 L 196 798 Z",
    "M 252 754 L 282 754 L 282 798 L 252 798 Z",
  ],
} as const;

// ART-11 cutaway: rooms, appliance glyphs, zones and the surplus path.
export const CUTAWAY = {
  rooms: [
    { id: "kitchen", x: 1176, y: 632, w: 196, h: 170 },
    { id: "living", x: 1382, y: 632, w: 160, h: 170 },
  ],
  fridge: { x: 1200, y: 656, w: 58, h: 124 },
  lamp: { cx: 1458, cy: 692, r: 20 },
  // One thin open service drop: house wall → along the dusk wire span →
  // distant pole crossarm. Drawn from the house end so the visible part
  // appears first while the pole enters the frame as the crane settles.
  // Shares the exterior wire's exact curve (control 700 700) so the schematic
  // and the physical wire coincide during the 2064–2076 peel.
  gridPath: "M 1150 700 L 1030 690 Q 700 700 366 636",
  gridPathLength: 795,
  tags: {
    kitchen: { x: 1188, y: 610 },
    living: { x: 1394, y: 610 },
    grid: { x: 664, y: 664 },
  },
} as const;

// Two distant tree-line silhouettes for layered environmental depth.
export const BACKGROUND_RIDGES = [
  {
    opacity: 0.45,
    points:
      "0,780 180,742 420,768 640,730 900,764 1150,738 1500,770 1920,742 1920,802 0,802",
  },
  {
    opacity: 0.25,
    points:
      "0,796 260,772 520,790 760,766 1040,792 1360,776 1700,796 1920,782 1920,802 0,802",
  },
] as const;

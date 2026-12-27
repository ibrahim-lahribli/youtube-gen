// ART-2 shared geometry — the macro silicon lattice world (S2–S4).
// Pure data + pure functions, mirroring house/geometry.ts. Deterministic
// jitter only: a spatial hash, never Math.random or a frame counter.

import { lattice } from "../../tokens";
import { HEIGHT, WIDTH } from "../../timeline";
import { PANEL_PLANE } from "../house/geometry";

const { pitch, planeDepths, planeBlur, planeContrast } = lattice;

// The S1→S2 scale tie: the thin light gap between two panel cells keeps the
// same width ratio as the physical cell gap in PANEL_PLANE.
export const BOUNDARY_GAP_RATIO = PANEL_PLANE.gapU;

export const planeDepth = (plane: number): number => planeDepths[plane];

// Spatial hash → [-1, 1], stable across frames.
const hashJitter = (plane: number, col: number, row: number): number => {
  let h = (col * 374761393 + row * 668265263 + plane * 2246822519) >>> 0;
  h = (h ^ (h >> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  h = (h ^ (h >> 16)) >>> 0;
  return (h / 0xffffffff) * 2 - 1;
};

const JITTER = 0.04; // ±4 % of pitch — crystalline order, not a printed grid

export type LatticeNode = {
  readonly x: number;
  readonly y: number;
  readonly col: number;
  readonly row: number;
};

// Rows are staggered by half a pitch; plane depth scales the whole grid.
export const nodeAt = (plane: number, col: number, row: number): LatticeNode => {
  const depth = planeDepth(plane);
  const stagger = (row % 2) * 0.5 * pitch;
  return {
    col,
    row,
    x: (col * pitch + stagger + hashJitter(plane, col, row) * pitch * JITTER) * depth,
    y: (row * pitch * 0.9 + hashJitter(plane, row, col) * pitch * JITTER) * depth,
  };
};

// The S2+S3 lateral tracks scroll the world left by ~1.9 k px; the grid must
// be generated wide enough that no plane runs out mid-scene. Scenes that
// truck further (S5) pass a larger reserve through SiliconLattice.
export const SCROLL_RESERVE = 2100;

export const colsFor = (plane: number, scrollReserve = SCROLL_RESERVE): number =>
  Math.ceil((WIDTH + scrollReserve) / (pitch * planeDepth(plane))) + 3;

export const rowsFor = (plane: number): number =>
  Math.ceil(HEIGHT / (pitch * 0.9 * planeDepth(plane))) + 2;

export const planeStyle = (plane: number) => ({
  depth: planeDepths[plane],
  blur: planeBlur[plane],
  contrast: planeContrast[plane],
});

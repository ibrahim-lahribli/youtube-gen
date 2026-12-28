// P6 TOK-5 — the film-wide grain layer.
//
// One element at the composition root, so the grain is continuous across every
// cut and never resets at a scene boundary. Hard-light, not overlay: overlay
// scales with the base level, which on this near-ink field means no texture in
// the darks and the largest effect on the protected headline. Hard-light keeps
// the variation roughly constant across base levels (measured numbers:
// production/07-finishing-notes.md).
//
// A painted <canvas> rather than a background-image tile, because Remotion
// cannot wait for a CSS background to load (see remotion.dev/docs/
// troubleshooting/background-image) and the documented <Img> preload workaround
// depends on delayRender, which is a no-op in Studio preview. A canvas pattern
// fill needs no loading at all, so the identical pixels are produced in the
// preview, in `remotion still` and in `remotion render`.
//
// Determinism: the tile bank is built once per page load at module scope from
// remotion's seeded random(), never inside the render path, so a React remount
// cannot reshuffle it. No Math.random anywhere.

import { useLayoutEffect, useRef } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { CLOSING_FADE, grain } from "../../tokens";

let bank: readonly HTMLCanvasElement[] | null = null;

// Per-pixel white noise, written identically into R, G and B so the grain is
// luminance-only: a chromatic noise field would fight the designed warm palette.
const buildTile = (slot: number): HTMLCanvasElement => {
  const size = grain.tile;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("GrainOverlay: the render browser has no 2d canvas context");
  }
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i += 1) {
    const v = Math.round(random(`${grain.seed}-tile-${slot}-px-${i}`) * 255);
    image.data[i * 4] = v;
    image.data[i * 4 + 1] = v;
    image.data[i * 4 + 2] = v;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

const tiles = (): readonly HTMLCanvasElement[] => {
  if (bank === null) {
    bank = Array.from({ length: grain.bankSize }, (_, slot) => buildTile(slot));
  }
  return bank;
};

export const GrainOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slot = frame % grain.bankSize;
  // The bank alone is an 8-frame cycle: a spectral line at 3.75 Hz that survives
  // JPEG and reads as shimmer. The per-frame offset is what decorrelates
  // consecutive frames, so the bank and the offset are both needed.
  const offsetX = Math.floor(random(`${grain.seed}-x-${frame}`) * grain.tile);
  const offsetY = Math.floor(random(`${grain.seed}-y-${frame}`) * grain.tile);
  // This layer necessarily paints above Scene8's own closing fade, so it tapers
  // with it. Grain at full amplitude on a frame whose entire remaining signal is
  // the fade is noise on black rather than texture.
  const amplitude = interpolate(
    frame,
    [CLOSING_FADE.from, CLOSING_FADE.from + CLOSING_FADE.durationInFrames - 1],
    [grain.opacity, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }
    const pattern = ctx.createPattern(tiles()[slot], "repeat");
    if (!pattern) {
      return;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = pattern;
    ctx.translate(-offsetX, -offsetY);
    // One extra tile of coverage in each direction, so the offset never leaves
    // an unpainted band at the right or bottom edge.
    ctx.fillRect(0, 0, canvas.width + grain.tile, canvas.height + grain.tile);
  }, [slot, offsetX, offsetY]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: amplitude,
        mixBlendMode: "hard-light",
      }}
    />
  );
};

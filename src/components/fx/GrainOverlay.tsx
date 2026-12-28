// P6 TOK-5 — the film-wide grain layer, the approved additive model.
//
// Owner decision A supersedes both the original "overlay blend" asset-list
// wording and the interim hard-light implementation: the grain must be a true
// addition, Yout = clamp(Ybase + N), with N signed, zero-mean and independent
// of the base level. No CSS blend mode can do this (overlay and hard-light
// scale their response with the base; plus-lighter cannot subtract), so the
// compositing runs as an SVG filter over the scene stack:
//
//   feImage(tile) -> feTile -> feComposite
//     operator="arithmetic" k1=0 k2=1 k3=1 k4=-128/255
//     out = clamp(src + tile - 128/255)
//
// Working pixel space: 8-bit display-referred sRGB, full range, per channel.
// color-interpolation-filters="sRGB" is load-bearing: the SVG default
// (linearRGB) would bend the code steps non-uniformly. Tile pixels are
// v = 128 + n with n uniform integer noise in [-a, +a], written identically
// into R, G and B, so N is luminance-only and zero-mean by construction, and
// the amplitude a never depends on the base level.
//
// Determinism: the tile is rebuilt during render (useMemo, never an effect)
// from remotion's seeded random(), keyed by the absolute frame index.
// canvas.toDataURL is synchronous and byte-stable within one
// Chromium build, so Studio preview, `remotion still` and `remotion render`
// paint identical pixels. A fresh per-pixel noise field every frame also
// decorrelates consecutive frames without the old 8-tile bank, so no bank
// period can survive as shimmer. Within one frame feTile repeats the
// grain.tile-sized field; that spatial periodicity is measured, not assumed
// away, in production/07-finishing-notes.md.
//
// Amplitude ramps to zero across CLOSING_FADE by regenerating the tile, not
// with CSS opacity (opacity was itself base-level damping). At a = 0 the tile
// is flat 128, which makes the whole filter an exact identity.
//
// feImage takes a data URL because Chrome does not resolve same-document
// <feImage href="#id"> references. The filter region is pinned to the frame
// (filterUnits="userSpaceOnUse") so Blink rasterizes exactly 1920x1080 rather
// than the default -10 %/120 % overscan, and the tile grid anchors at (0, 0).

import { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CLOSING_FADE, grain } from "../../tokens";

const filterId = "p6-grain";

// Signed integer noise in [-a, +a], exactly uniform, so the tile mean is 128.
const grainNoise = (seedKey: string, amplitude: number): number =>
  Math.floor(random(seedKey) * (2 * amplitude + 1)) - amplitude;

export const grainAmplitudeCodes = (frame: number): number =>
  Math.round(
    interpolate(
      frame,
      [
        CLOSING_FADE.from,
        CLOSING_FADE.from + CLOSING_FADE.durationInFrames - 1,
      ],
      [grain.amplitudeCodes, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    ),
  );

let tileCanvas: HTMLCanvasElement | null = null;
let cachedFrame = -1;
let cachedHref = "";

const buildTile = (frame: number): string => {
  if (frame === cachedFrame) {
    return cachedHref;
  }
  const size = grain.tile;
  if (tileCanvas === null) {
    tileCanvas = document.createElement("canvas");
    tileCanvas.width = size;
    tileCanvas.height = size;
  }
  const ctx = tileCanvas.getContext("2d");
  if (!ctx) {
    throw new Error(
      "GrainOverlay: the render browser has no 2d canvas context",
    );
  }
  const amplitude = grainAmplitudeCodes(frame);
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i += 1) {
    const v =
      128 +
      (amplitude === 0
        ? 0
        : grainNoise(`${grain.seed}-f${frame}-px-${i}`, amplitude));
    image.data[i * 4] = v;
    image.data[i * 4 + 1] = v;
    image.data[i * 4 + 2] = v;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  cachedFrame = frame;
  // Explicit PNG. An earlier revision asked for image/bmp to skip PNG's
  // deflate pass, but Chromium's canvas encoder supports only png/jpeg/webp,
  // and the HTML spec falls back to PNG for unsupported types, so the bmp
  // request silently returned PNG (verified in the render browser: an 8x8
  // canvas gave byte-identical image/bmp and image/png data URLs). Asking
  // for the real format removes the misleading literal; tile pixels are
  // lossless either way, so rendered frames are byte-identical before and
  // after this change.
  cachedHref = tileCanvas.toDataURL("image/png");
  return cachedHref;
};

export const GrainOverlay: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const href = useMemo(() => buildTile(frame), [frame]);
  return (
    <>
      <svg aria-hidden width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x={0}
            y={0}
            width={width}
            height={height}
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={href}
              x={0}
              y={0}
              width={grain.tile}
              height={grain.tile}
              preserveAspectRatio="none"
              result="tile"
            />
            <feTile in="tile" result="noise" />
            <feComposite
              in="SourceGraphic"
              in2="noise"
              operator="arithmetic"
              k1={0}
              k2={1}
              k3={1}
              k4={-128 / 255}
            />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${filterId})` }}>
        {children}
      </AbsoluteFill>
    </>
  );
};

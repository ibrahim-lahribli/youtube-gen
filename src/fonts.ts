// FNT-1/FNT-2 — local typography loading (P4). No network fonts, no extra
// packages: each approved face is a variable-instance woff2 in public/fonts/,
// registered with @font-face semantics through the CSS Font Loading API.
// delayRender blocks every capture (Studio, still, render) until all faces are
// in document.fonts; a failure cancels the render instead of silently falling
// back to Georgia/Arial. Provenance: public/fonts/README.md.

import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

type FaceSpec = {
  readonly family: string;
  readonly weight: string; // CSS weight range served by the variable file
  readonly style: "normal" | "italic";
  readonly file: string;
};

const FACES: readonly FaceSpec[] = [
  // Newsreader variable (wght 200-800) — approved styles 400/500/600.
  {
    family: "Newsreader",
    weight: "400 600",
    style: "normal",
    file: "fonts/newsreader-latin.woff2",
  },
  // IBM Plex Sans variable (wght 100-700) — approved styles 500/600. Text at
  // weight 400 resolves to Medium 500 (owner decision 2026-12-27, P4).
  {
    family: "IBM Plex Sans",
    weight: "500 600",
    style: "normal",
    file: "fonts/ibm-plex-sans-latin.woff2",
  },
  // FNT-1 italic — deferred (storyboard S8 closing line is text-free).
  // Enable with: { family: "Newsreader", weight: "400 600", style: "italic",
  // file: "fonts/newsreader-latin-italic.woff2" }
];

const loadLocalFonts = (): void => {
  const handle = delayRender("Loading local fonts (FNT-1/FNT-2)");
  Promise.all(
    FACES.map(async (face) => {
      const font = new FontFace(
        face.family,
        `url('${staticFile(face.file)}') format('woff2')`,
        { weight: face.weight, style: face.style, display: "block" },
      );
      const loaded = await font.load();
      document.fonts.add(loaded);
    }),
  )
    .then(() => continueRender(handle))
    .catch((error: unknown) => {
      cancelRender(
        new Error(
          `Local font loading failed: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        ),
      );
    });
};

// Runs once per page load (Studio bundle, `remotion still`, `remotion render`).
// Studio HMR may re-evaluate the module; duplicate FontFace registrations for
// the same source are harmless, so only the first pass gates the render.
let started = false;
export const startLocalFontLoading = (): void => {
  if (started) return;
  started = true;
  loadLocalFonts();
};

startLocalFontLoading();

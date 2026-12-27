// FNT-1/FNT-2 — local typography loading (P4). No network fonts, no extra
// packages: each approved face is a variable-instance woff2 in public/fonts/,
// registered with @font-face semantics through the CSS Font Loading API.
//
// Readiness, per capture path (Remotion 4.0.551):
// - Render (CLI still/render): delayRender blocks every frame until all faces
//   have loaded; a failure cancels the render instead of silently falling back
//   to Georgia/Arial.
// - Preview (Studio/Player): delayRender/cancelRender are documented no-ops
//   there (https://remotion.dev/docs/delay-render: "no effect ... in a preview
//   environment"). Preview correctness comes from two measured facts
//   (.review/p4/studio-readiness-evidence.md, 2026-12-27):
//   1. the local woff2 fetch completes (~160 ms from localhost) before the
//      composition's first paint (~820 ms), so Studio never paints the
//      fallback stack; and
//   2. even if that race flipped, adding the loaded face to document.fonts
//      makes the browser repaint the text with the real face (observed
//      width change 824.64 -> 793.67 px), so the fallback is never the final
//      preview state.
//   A failed load additionally logs and paints an on-screen banner, because
//   cancelRender is a no-op in preview environments.
// Provenance: public/fonts/README.md.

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

const reportFailure = (error: unknown): void => {
  const message = `Local font loading failed: ${
    error instanceof Error ? error.message : String(error)
  }`;
  // Hard stop for CLI renders (no-op in Studio/Player):
  cancelRender(new Error(message, { cause: error }));
  // Visible + diagnosable in preview environments:
  console.error(message, error);
  const banner = document.createElement("div");
  banner.setAttribute("role", "alert");
  banner.textContent =
    "P4 font gate FAILED — on-screen type is rendering from the fallback stack. " +
    message;
  banner.style.cssText =
    "position:fixed;left:0;right:0;top:0;z-index:2147483647;padding:12px 16px;" +
    "background:#b00020;color:#fff;font:600 16px/1.4 sans-serif;";
  document.body.appendChild(banner);
};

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
    .catch(reportFailure);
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

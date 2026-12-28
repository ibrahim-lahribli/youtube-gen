// Shared design tokens (TOK-1 … TOK-7) from production/01-creative-brief.md §4
// and production/04-asset-list.md §3. Independent of any scene implementation.

import { Easing } from "remotion";

// Re-exported so scenes import the timeline reference (TOK-8) from one place.
// The values themselves live in timeline.ts — never duplicated here.
export {
  SCENES,
  TOTAL_FRAMES,
  FPS,
  WIDTH,
  HEIGHT,
  BEAT,
  S7_DISSOLVE,
  CLOSING_FADE,
  S1_MOTION,
  S8_ZONES,
  S2_MOTION,
  S3_BEATS,
  S4_BEATS,
  S5_MOTION,
  S6_BEATS,
  S7_BEATS,
  sceneLocal,
  endFrame,
  sceneRangeLabel,
  secondsLabel,
  validateTimeline,
  type SceneSpec,
} from "./timeline";

// TOK-1 — palette. All light sources warm, all electricity cool.
export const palette = {
  ink: "#0A1118", // base background
  deepBlue: "#101B26", // sky, shadow, room walls
  siliconNode: "#2E4257", // lattice atoms
  siliconEdge: "#46647F", // lattice bonds
  sunCore: "#FFE9B8", // highlights, photon heads
  photonAmber: "#FFD27A", // beams, flares
  sunBodyFrom: "#FFB347", // sun gradient start
  sunBodyTo: "#FF8C42", // sun gradient end (never flat)
  electronCyan: "#4FD1E3", // the characters of the film
  electronGlow: "#7FF3FF", // trails, blooms
  frontLayer: "#2A6F7B", // top treated layer (internal name only, never on screen)
  backLayer: "#7A4B2A", // bottom treated layer (internal name only, never on screen)
  acAmber: "#FFC96B", // post-inverter current, window light
  windowLight: "#FFD9A0", // dusk window glow (S7 dissolve into S8, storyboard S8)
  paperText: "#F4F1EA", // all on-screen type, used at paperOpacity (never pure white)
} as const;

// TOK-2 — typography. Font files are wired in P4 (public/fonts/, loaded by
// src/fonts.ts via staticFile + the CSS Font Loading API). CLI renders are
// gated with delayRender/cancelRender, so they never fall back silently; the
// fallback stacks below still do real work: they carry out-of-subset glyphs
// (e.g. →, FNT-3) and any pre-registration frame in Studio/Player, where
// delayRender is a documented no-op. See public/fonts/README.md.
export const type = {
  displayFamily: '"Newsreader", Georgia, serif',
  labelFamily: '"IBM Plex Sans", Arial, sans-serif',
  sizes: {
    headline: 84, // main headline minimum at 1080p
    supporting: 44, // supporting text floor
    label: 48, // technical labels
    decorative: 40, // decorative scale (S8 zone tags)
    decorativeSmall: 36, // decorative scale (S2 inset captions)
  },
  labelTracking: "0.08em",
  paperOpacity: 0.86,
} as const;

// TOK-4 — safe area at 1920×1080.
export const safe = {
  side: 80, // key text >= 80 px from left/right edges
  topBottom: 100, // >= 100 px from top/bottom
} as const;

// TOK-3 — easing. No constant-speed movement, no default ease-in-out.
export const ease = {
  // Long ease-outs: slow in, quicker out.
  outExpo: Easing.bezier(0.16, 1, 0.3, 1),
  // For loops and ambient motion.
  inOutSoft: Easing.bezier(0.45, 0.05, 0.35, 1),
  // Ease-in for the S1 dive acceleration (storyboard S1: "from 5.4 s the push accelerates").
  pushIn: Easing.bezier(0.7, 0, 0.84, 0),
} as const;

// TOK-7 — electron constants. Same component, same radius at every scale
// (appears in S3, S4, S5, S7).
export const electron = {
  radius: 7, // px at 1080p
  trailFrames: [12, 18] as const, // fading trail length
  fill: palette.electronCyan,
  glow: palette.electronGlow,
} as const;

// Photon constants (S3). Arrival is irregular — quantum, not a metronome.
// Amber scope (brief §7 colour argument): photonAmber (#FFD27A) is the light
// side — beams from S3 and the S4 pair-partner outline (ART-4). acAmber
// (#FFC96B) is the post-inverter warm and must not appear before S6/S7.
export const photon = {
  head: palette.sunCore,
  beam: palette.photonAmber,
  arrivalGapSeconds: [0.35, 1.1] as const, // deliberate uneven rhythm
} as const;

// ART-2 silicon lattice (S2–S4). Parallax depth per plane (front→back).
export const lattice = {
  planeDepths: [1.0, 0.7, 0.45] as const,
  shimmerBound: 0.005, // 0.5 % — alive but dormant
  nodeRadius: 9, // px at 1080p, front plane
  pitch: 116, // px between front-plane nodes
  planeBlur: ["0px", "3px", "7px"] as const,
  planeContrast: [1, 0.72, 0.5] as const,
} as const;

// ART-5 cell cross-section (S4–S5). The band is a fixed spatial gradient —
// never keyed to the frame (P2 gate: "no gate, no bounce, no moving band").
export const cell = {
  bandWidth: 40, // px, the static field band
  zSplit: 40, // px layer separation on Z at 28.0 s
  pullBack: 0.65, // ≈35 % scale reduction across the scene
} as const;

// TOK-5 / TOK-6 — finish-pass values, wired in P6.
//
// The brief asks for "3–4 % animated noise, seed-per-frame, overlay blend".
// The blend is hard-light instead of overlay: overlay scales its effect with
// the base level, so on this near-ink field it computes to well under one code
// of variation while its largest effect lands on the protected headline.
// Hard-light keeps the variation roughly constant across base levels.
// Measurements and the rejected alternatives: production/07-finishing-notes.md.
export const grain = {
  opacityRange: [0.03, 0.04] as const, // animated film grain over the whole film
  opacity: 0.03, // inside opacityRange, and the amplitude knob
  tile: 128, // px per noise tile; per-pixel white noise, so the repeat is invisible
  bankSize: 8, // distinct tiles before the bank recycles
  seed: "p6-grain", // prefix for every remotion random() seed
} as const;

export const glow = {
  // Halation and soft bloom on light sources only. No glow on text or wires.
  warmSourcesOnly: true,
  // A new halo ellipse under a small solid emitter (ART-3's photon head),
  // sized from the core radius. Stops are [offset, stop-opacity].
  head: {
    radiusScale: 4.5,
    stops: [
      [0, 0.1],
      [0.45, 0.035],
      [1, 0],
    ] as const,
  },
  // An existing hard-edged emissive keeps its footprint and its element
  // opacity; only its fill gains a falloff, so no new bright area is created.
  edge: {
    stops: [
      [0, 1],
      [0.6, 0.72],
      [1, 0],
    ] as const,
  },
  maxStopOpacity: 0.1, // guard: the peak a new halo stop may reach
} as const;

// Motion rules from the brief, as machine-readable bounds.
export const motion = {
  cameraDriftPerSecond: 0.06, // <= 6 % of frame height per second
  labelFadeInFrames: [8, 10] as const,
  labelFadeOutFrames: 8,
  focalContrastFloor: 0.6, // everything but the focal element at <= 60 % contrast
} as const;

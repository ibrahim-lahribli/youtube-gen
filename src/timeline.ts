// Single source of truth for the SolarExplainer timeline (TOK-8).
// Keep src/Root.tsx registration values in sync with these constants.
// Pure TypeScript — no remotion imports, so this file can be executed
// directly with `node src/timeline.ts` to run the validation.

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TOTAL_FRAMES = 2250;

export type SceneAccentKey =
  | "sunBodyFrom"
  | "siliconEdge"
  | "photonAmber"
  | "frontLayer"
  | "electronCyan"
  | "acAmber"
  | "sunCore";

export type SceneSpec = {
  readonly id: string;
  readonly name: string;
  readonly from: number;
  readonly durationInFrames: number;
  readonly accent: SceneAccentKey;
  readonly accentAlt?: SceneAccentKey;
};

// Scene table from production/03-storyboard.md — master timeline.
// Never duplicate these numbers elsewhere; import from here.
export const SCENES: readonly SceneSpec[] = [
  { id: "S1", name: "The Promise", from: 0, durationInFrames: 210, accent: "sunBodyFrom" },
  { id: "S2", name: "The Semiconductor", from: 210, durationInFrames: 270, accent: "siliconEdge" },
  { id: "S3", name: "Photons Arrive", from: 480, durationInFrames: 330, accent: "photonAmber" },
  { id: "S4", name: "One Way Only", from: 810, durationInFrames: 270, accent: "frontLayer" },
  { id: "S5", name: "Direct Current", from: 1080, durationInFrames: 270, accent: "electronCyan" },
  { id: "S6", name: "The Mismatch", from: 1350, durationInFrames: 300, accent: "acAmber" },
  { id: "S7", name: "DC becomes AC", from: 1650, durationInFrames: 240, accent: "electronCyan", accentAlt: "acAmber" },
  { id: "S8", name: "Lights On", from: 1890, durationInFrames: 360, accent: "sunCore" },
] as const;

// Frame-exact marks from the storyboard continuity notes.
export const BEAT = { from: 2031, durationInFrames: 45 } as const; // narration-free beat 2031–2076
export const S7_DISSOLVE = { from: 1845, durationInFrames: 45 } as const; // S7→S8 dissolve, authored inside S7's tail
export const CLOSING_FADE = { from: 2232, durationInFrames: 18 } as const; // fade to ink 2232–2250

// P1 scene-internal beats (storyboard S1 camera + S8 zone schedule).
// All values are ABSOLUTE frames; scenes convert with sceneLocal().
export const S1_MOTION = {
  diveFrom: 162, // 5.4 s: the push accelerates toward one panel cell
  flare: 177, // 5.9 s: light flare across the panel face; headline lands here
  headlineFade: 10, // frames
} as const;
export const S8_ZONES = {
  fridge: 1926, // 64.2 s
  lamp: 1962, // 65.4 s
  grid: 1998, // 66.6 s
  zoneFade: 12, // frames per zone illumination fade
  craneTo: 2070, // 69.0 s: crane-back settles into the locked dusk wide
  stage2From: 2076, // 69.2 s: cutaway overlay fully gone; closing line begins
} as const;

// P2 scene-internal beats (storyboard S2–S5).
// All values are ABSOLUTE frames; scenes convert with sceneLocal().
export const S2_MOTION = {
  grazeFrom: 210, // 7.0 s: S1 dive handoff — cell-boundary gap grazes lower edge
  grazeTo: 219, // 7.3 s: scale-through complete
  label: 258, // 8.6 s: SEMICONDUCTOR
  insetFrom: 315, // 10.5 s: sand→ingot→wafer→cell strip
  insetCaption: 330, // 11.0 s
  supporting: 372, // 12.4 s: supporting line
  rackFocus: 435, // 14.5 s: inset softens, front plane sharpens
} as const;
export const S3_BEATS = {
  flash: 480, // 16.0 s: first photon enters; 3-frame full-frame luminance
  flashFrames: 3,
  photonsLabel: 510, // 17.0 s
  photonsOut: 570, // 19.0 s
  reflect: 522, // ~17.4 s
  transmit: 588, // ~19.6 s
  absorb: 642, // ~21.4 s
  firstElectron: 726, // 24.2 s: "free electrons"
  cascadeFrom: 747, // 24.9 s: cascade bloom begins (wordless tail to 810)
} as const;
export const S4_BEATS = {
  generationFrom: 810, // 27.0–29.4 s: pairs struck near the band
  separationFrom: 882, // 29.4 s: halves pulled across the static band
  collectionFrom: 966, // 32.2 s: contacts gather
  externalFrom: 1038, // 34.6 s: loop closes through the circuit
  splitZ: 840, // 28.0 s: layers separate ~40 px on Z
  oneDirection: 864, // 28.8 s: "one direction only"
  voltage: 978, // 32.6 s
  ghostFrom: 990, // 33.0 s: AA battery ghost, fades over 12 frames
  ghostFade: 12,
  ignite: 1044, // 34.8 s: contact grid ignites L→R into the S5 whip
} as const;
export const S5_MOTION = {
  diagram: 1155, // 38.5 s: DC micro-diagram fades in
  diagramStroke: 20, // frames of drawn-on stroke
  label: 1164, // 38.8 s: DIRECT CURRENT
  dcAppend: 1218, // 40.6 s: " (DC)"
  supporting: 1236, // 41.2 s: "one direction, steady"
  craneFrom: 1275, // 42.5 s: crane-up + 18 % zoom-out (S6/S7 inverter seed)
} as const;

// P3 scene-internal beats (storyboard S6–S7).
// All values are ABSOLUTE frames; scenes convert with sceneLocal().
export const S6_BEATS = {
  axis: 1380, // 46.0 s: one zero axis draws across the wall wiring
  strokeFrames: 20, // both traces stroke on (matches S5_MOTION.diagramStroke)
  dcFrom: 1390, // flat cyan DC trace travels in along the axis
  acFrom: 1410, // amber AC wave strokes onto the same axis and scale
  labelDc: 1407, // 46.9 s: "from the panels: DC"
  labelCrossfade: 1500, // 50.0 s: "the house is fed: AC" in as the DC label out
  labelFadeOut: 8, // frames — one label group on screen at a time
  stillFrom: 1485, // 49.5 s: both traces absolutely still…
  stillTo: 1530, // …held 1.5 s, no bounce, no nudge
  rackFrom: 1518, // 50.6 s: rack focus from the traces to the box…
  rackTo: 1548, // 51.6 s — 30-frame transition
  labelInverter: 1542, // 51.4 s: INVERTER, anchored to the box
  dollyFrom: 1350, // lateral dolly starts on the hard cut
  dollySettle: 1485, // dolly fully settled before the still hold begins
} as const;
export const S7_BEATS = {
  ledOn: 1650, // 55.0 s: inverter switch-on — S7's first frame (hard cut)
  pulseFrames: 6, // white pulse washes from the box across the frame
  drawFrom: 1656, // 55.6 s: the sine strokes out of the inverter…
  drawTo: 1815, // 60.5 s: ~3.5 illustrative cycles drawn (composition, not Hz)
  cycles: 3.5, // drawn cycle count — never labelled as a measurement
  periodFrames: 45, // shuffle strip shares the wave's drawn period
  labelDc: 1680, // 56.0 s: DC
  labelAc: 1752, // 58.4 s: AC
  supporting: 1818, // 60.6 s: "alternating current"
  supportingOutFrom: 1834, // 8-frame fade-out…
  supportingOutTo: 1842, // 61.4 s: cleared before the dissolve begins
  pushFrom: 1815, // 60.5 s: 12 % push-in on a crest…
  pushAmount: 0.12, // …running straight through the S7→S8 dissolve
} as const;

export const sceneLocal = (scene: SceneSpec, absoluteFrame: number): number =>
  absoluteFrame - scene.from;

export const endFrame = (scene: SceneSpec): number => scene.from + scene.durationInFrames;

export const secondsLabel = (frame: number): string =>
  `${(frame / FPS).toFixed(1)}s`;

export const sceneRangeLabel = (scene: SceneSpec): string =>
  `frames ${scene.from}–${endFrame(scene)} · ${secondsLabel(scene.from)}–${secondsLabel(endFrame(scene))}`;

export const validateTimeline = (): void => {
  const errors: string[] = [];
  let cursor = 0;
  SCENES.forEach((scene, index) => {
    if (!Number.isInteger(scene.from) || !Number.isInteger(scene.durationInFrames)) {
      errors.push(`${scene.id}: non-integer frame values`);
    }
    if (scene.durationInFrames <= 0) {
      errors.push(`${scene.id}: duration must be positive`);
    }
    if (scene.from !== cursor) {
      errors.push(
        `${scene.id}: starts at ${scene.from}, expected ${cursor} (gap or overlap with previous scene)`,
      );
    }
    cursor = endFrame(scene);
    if (index === 0 && scene.from !== 0) {
      errors.push(`first scene must start at frame 0`);
    }
  });
  if (cursor !== TOTAL_FRAMES) {
    errors.push(`scenes end at ${cursor}, expected TOTAL_FRAMES=${TOTAL_FRAMES}`);
  }
  for (const mark of [BEAT, S7_DISSOLVE, CLOSING_FADE]) {
    if (mark.from < 0 || mark.from + mark.durationInFrames > TOTAL_FRAMES) {
      errors.push(`frame mark ${mark.from}+${mark.durationInFrames} falls outside the timeline`);
    }
  }
  const inside = (scene: SceneSpec, frame: number): boolean =>
    frame >= scene.from && frame < endFrame(scene);
  const s1 = SCENES[0];
  const s2 = SCENES[1];
  const s3 = SCENES[2];
  const s4 = SCENES[3];
  const s5 = SCENES[4];
  const s6 = SCENES[5];
  const s7 = SCENES[6];
  const s8 = SCENES[7];
  for (const frame of [S1_MOTION.diveFrom, S1_MOTION.flare]) {
    if (!inside(s1, frame)) {
      errors.push(`S1 beat frame ${frame} falls outside S1 (${s1.from}–${endFrame(s1)})`);
    }
  }
  for (const frame of [
    S2_MOTION.grazeFrom,
    S2_MOTION.grazeTo,
    S2_MOTION.label,
    S2_MOTION.insetFrom,
    S2_MOTION.insetCaption,
    S2_MOTION.supporting,
    S2_MOTION.rackFocus,
  ]) {
    if (!inside(s2, frame)) {
      errors.push(`S2 beat frame ${frame} falls outside S2 (${s2.from}–${endFrame(s2)})`);
    }
  }
  for (const frame of [
    S3_BEATS.flash,
    S3_BEATS.photonsLabel,
    S3_BEATS.photonsOut,
    S3_BEATS.reflect,
    S3_BEATS.transmit,
    S3_BEATS.absorb,
    S3_BEATS.firstElectron,
    S3_BEATS.cascadeFrom,
  ]) {
    if (!inside(s3, frame)) {
      errors.push(`S3 beat frame ${frame} falls outside S3 (${s3.from}–${endFrame(s3)})`);
    }
  }
  for (const frame of [
    S4_BEATS.generationFrom,
    S4_BEATS.separationFrom,
    S4_BEATS.collectionFrom,
    S4_BEATS.externalFrom,
    S4_BEATS.splitZ,
    S4_BEATS.oneDirection,
    S4_BEATS.voltage,
    S4_BEATS.ghostFrom,
    S4_BEATS.ghostFrom + S4_BEATS.ghostFade,
    S4_BEATS.ignite,
  ]) {
    if (!inside(s4, frame)) {
      errors.push(`S4 beat frame ${frame} falls outside S4 (${s4.from}–${endFrame(s4)})`);
    }
  }
  for (const frame of [
    S5_MOTION.diagram,
    S5_MOTION.diagram + S5_MOTION.diagramStroke,
    S5_MOTION.label,
    S5_MOTION.dcAppend,
    S5_MOTION.supporting,
    S5_MOTION.craneFrom,
  ]) {
    if (!inside(s5, frame)) {
      errors.push(`S5 beat frame ${frame} falls outside S5 (${s5.from}–${endFrame(s5)})`);
    }
  }
  for (const frame of [
    S6_BEATS.axis,
    S6_BEATS.axis + S6_BEATS.strokeFrames,
    S6_BEATS.dcFrom + S6_BEATS.strokeFrames,
    S6_BEATS.acFrom + S6_BEATS.strokeFrames,
    S6_BEATS.labelDc,
    S6_BEATS.labelCrossfade + S6_BEATS.labelFadeOut,
    S6_BEATS.stillFrom,
    S6_BEATS.stillTo,
    S6_BEATS.rackFrom,
    S6_BEATS.rackTo,
    S6_BEATS.labelInverter,
    S6_BEATS.dollySettle,
  ]) {
    if (!inside(s6, frame)) {
      errors.push(`S6 beat frame ${frame} falls outside S6 (${s6.from}–${endFrame(s6)})`);
    }
  }
  for (const frame of [
    S7_BEATS.ledOn,
    S7_BEATS.ledOn + S7_BEATS.pulseFrames,
    S7_BEATS.drawFrom,
    S7_BEATS.drawTo,
    S7_BEATS.labelDc,
    S7_BEATS.labelAc,
    S7_BEATS.supporting,
    S7_BEATS.supportingOutFrom,
    S7_BEATS.supportingOutTo,
    S7_BEATS.pushFrom,
  ]) {
    if (!inside(s7, frame)) {
      errors.push(`S7 beat frame ${frame} falls outside S7 (${s7.from}–${endFrame(s7)})`);
    }
  }
  // P3 cross-invariants: the switch-on is S7's first frame, the drawn wave and
  // the supporting label clear before the dissolve, and the dissolve consumes
  // exactly S7's tail so the 2250-frame sum stays honest with no overlap math.
  if (S7_BEATS.ledOn !== s7.from) {
    errors.push(`S7 switch-on ${S7_BEATS.ledOn} must equal the S7 scene cut ${s7.from}`);
  }
  if (S7_BEATS.drawFrom < S7_BEATS.ledOn + S7_BEATS.pulseFrames) {
    errors.push(`S7 sine draw must begin after the switch-on pulse ends`);
  }
  if (S7_BEATS.drawTo > S7_DISSOLVE.from) {
    errors.push(`S7 sine must finish drawing before the dissolve at ${S7_DISSOLVE.from}`);
  }
  if (S7_BEATS.supportingOutTo > S7_DISSOLVE.from) {
    errors.push(`S7 supporting label must clear before the dissolve at ${S7_DISSOLVE.from}`);
  }
  if (
    S7_DISSOLVE.from + S7_DISSOLVE.durationInFrames !== endFrame(s7) ||
    S7_DISSOLVE.from < s7.from
  ) {
    errors.push(`S7 dissolve must consume exactly S7's tail (${s7.from}–${endFrame(s7)})`);
  }
  if (S6_BEATS.axis >= S6_BEATS.dcFrom || S6_BEATS.dcFrom >= S6_BEATS.acFrom) {
    errors.push(`S6 traces must enter in order: axis, DC, AC`);
  }
  if (S6_BEATS.acFrom + S6_BEATS.strokeFrames > S6_BEATS.labelCrossfade) {
    errors.push(`S6 AC trace must finish stroking before the 50.0 s label crossfade`);
  }
  if (S6_BEATS.dollySettle > S6_BEATS.stillFrom) {
    errors.push(`S6 dolly must settle no later than the still hold begins`);
  }
  if (S6_BEATS.stillTo > S6_BEATS.rackTo) {
    errors.push(`S6 still hold must end before the rack focus completes`);
  }
  for (const frame of [
    S8_ZONES.fridge,
    S8_ZONES.lamp,
    S8_ZONES.grid,
    S8_ZONES.fridge + S8_ZONES.zoneFade,
    S8_ZONES.craneTo,
    S8_ZONES.stage2From,
  ]) {
    if (!inside(s8, frame)) {
      errors.push(`S8 beat frame ${frame} falls outside S8 (${s8.from}–${endFrame(s8)})`);
    }
  }
  if (errors.length > 0) {
    throw new Error(`Timeline validation failed:\n${errors.join("\n")}`);
  }
};

// Runs on every import — Studio and render fail loudly on a broken table.
validateTimeline();

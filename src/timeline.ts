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
  if (errors.length > 0) {
    throw new Error(`Timeline validation failed:\n${errors.join("\n")}`);
  }
};

// Runs on every import — Studio and render fail loudly on a broken table.
validateTimeline();

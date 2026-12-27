// P5 — audio cue table. One place for every sound: frames, files, volume
// automations and the reasons. Sequenced by <Track name="Audio"> in
// SolarExplainer.tsx; validated on import like timeline.ts does.
// Frame sources: scene/beat anchors come from src/timeline.ts constants —
// never re-typed numbers. Asset sync offsets (hit points) come from
// public/audio/p5/SELECTED.json (measured SoundKit manifest).

import { interpolate } from "remotion";
import {
  BEAT,
  CLOSING_FADE,
  FPS,
  S1_MOTION,
  S2_MOTION,
  S3_BEATS,
  S4_BEATS,
  S7_BEATS,
  S8_ZONES,
  SCENES,
  TOTAL_FRAMES,
} from "./timeline";

const f = (ms: number): number => Math.round(ms / 1000 * FPS);

const FLARE = S1_MOTION.flare; // 177 — light flare across the panel
const HARD_CUT = SCENES[5].from; // 1350 — "But" / music drop-out
const SWITCH_ON = S7_BEATS.ledOn; // 1650 — percussion returns
const RESOLVE = S8_ZONES.stage2From; // 2076 — major chord resolution
const S5_IN = SCENES[4].from; // 1080 — DC scene begins
const S6_IN = SCENES[5].from; // 1350 — domestic airlessness
const S7_IN = SCENES[6].from; // 1650
const S8_IN = SCENES[7].from; // 1890
const S1_IN = SCENES[0].from; // 0

export const MUSIC_STATES = {
  pulseFrom: 300, // 10.0 s: heartbeat pulse enters (storyboard S2)
  dropFrame: HARD_CUT,
  percReturn: SWITCH_ON,
  resolveFrom: RESOLVE,
  riserSyncMs: 645, // ascending-space-sweep hit point
  s1RiserSyncMs: 1075, // filtered-sci-fi-riser hit point
  sweepSyncMs: 298, // airy-sweep hit point
} as const;

// Script §3 timing map, absolute frames: future VO in/out windows.
// A VO conform ducks pad+pulse to ~71 % (−4 dB) inside these spans;
// P5 ships narration-free, so the windows exist as contract only.
export const VO_WINDOWS: readonly (readonly [number, number])[] = [
  [15, 177],
  [219, 468],
  [492, 747],
  [822, 1044],
  [1092, 1302],
  [1350, 1569],
  [1656, 1848],
  [1896, BEAT.from],
  [RESOLVE, CLOSING_FADE.from],
];

export type AudioLayer =
  | "pad"
  | "pulse"
  | "wind"
  | "room"
  | "humS4"
  | "humS5"
  | "humS6"
  | "humS7"
  | "sfx";

export type AudioCue = {
  readonly id: string;
  readonly file: string; // path under public/, resolved with staticFile()
  readonly layer: AudioLayer; // cues sharing a layer may not overlap
  readonly from: number;
  readonly durationInFrames: number;
  readonly breaks: readonly (readonly [number, number])[]; // local frame, volume
  readonly note: string;
};

const constVol = (v: number): readonly (readonly [number, number])[] => [[0, v]];

// Sustained beds occupy one layer exclusively (one texture per channel at a
// time); point effects in "sfx" may intentionally stack (thump+chime, riser
// under a sub hit, shimmer cascade).
const SUSTAIN_LAYERS: readonly AudioLayer[] = ["pad", "pulse", "wind", "room", "humS4", "humS5", "humS6", "humS7"];

export const AUDIO_CUES: readonly AudioCue[] = [
  {
    id: "pad-bed",
    file: "audio/p5/pad-bed.mp3",
    layer: "pad",
    from: S1_IN,
    durationInFrames: TOTAL_FRAMES,
    breaks: [
      [0, 0.25], // S1: sparse sustained tone, no pulse yet
      [240, 0.25],
      [MUSIC_STATES.pulseFrom, 0.4],
      [HARD_CUT - 1, 0.4],
      [HARD_CUT, 0.12], // 45.0 s: drop to the "single held note" state — same frame, no fade
      [SWITCH_ON - 1, 0.12],
      [SWITCH_ON, 0.45], // fullest with the percussion layer
      [BEAT.from - 1, 0.45],
      [BEAT.from, 0.4], // beat: bed decays onward; only percussion stops
      [RESOLVE, 0.42],
      [CLOSING_FADE.from - 1, 0.2],
      [CLOSING_FADE.from, 0.18], // fade to ink takes the mix with it
      [TOTAL_FRAMES, 0],
    ],
    note: "field-of-dreams (CC0). One pad carries all states via volume automation; percussion lives in its own gated layer.",
  },
  {
    id: "pulse-s2-s5",
    file: "audio/p5/pulse-loop.mp3",
    layer: "pulse",
    from: MUSIC_STATES.pulseFrom,
    durationInFrames: HARD_CUT - MUSIC_STATES.pulseFrom,
    breaks: [
      [0, 0],
      [60, 0.22],
    ],
    note: "now-thats-automation (CC0). Low heartbeat from 10.0 s, explicit through DC; stops dead on the 45.0 s cut.",
  },
  {
    id: "pulse-s7",
    file: "audio/p5/pulse-loop.mp3",
    layer: "pulse",
    from: SWITCH_ON,
    durationInFrames: BEAT.from - SWITCH_ON,
    breaks: constVol(0.28),
    note: "Percussion returns on the switch-on frame and stops at the beat boundary — no pulse in 2031–2076.",
  },
  {
    id: "wind-s1",
    file: "audio/p5/wind.flac",
    layer: "wind",
    from: S1_IN,
    durationInFrames: SCENES[0].durationInFrames,
    breaks: constVol(0.5),
    note: "Synthesized outdoor air bed (−42 LUFS) — the bundle has no ambience assets.",
  },
  {
    id: "wind-s8",
    file: "audio/p5/wind.flac",
    layer: "wind",
    from: S8_IN,
    durationInFrames: TOTAL_FRAMES - S8_IN,
    breaks: [
      [0, 0.5],
      [CLOSING_FADE.from - S8_IN, 0.5],
      [TOTAL_FRAMES - S8_IN, 0],
    ],
    note: "Wind returns in S8 — deliberate callback to S1 (storyboard S8).",
  },
  {
    id: "room-s6",
    file: "audio/p5/room-tone.flac",
    layer: "room",
    from: S6_IN,
    durationInFrames: S7_IN - S6_IN,
    breaks: [
      [0, 0],
      [20, 0.6],
    ],
    note: "Domestic room tone (fridge hum under lowpassed noise) replaces the electrical texture on the hard cut.",
  },
  {
    id: "room-s8",
    file: "audio/p5/room-tone.flac",
    layer: "room",
    from: S8_IN,
    durationInFrames: TOTAL_FRAMES - S8_IN,
    breaks: constVol(0.6),
    note: "House ambience carries the beat 2031–2076 together with the decaying pad.",
  },
  {
    id: "hum-swell",
    file: "audio/p5/hum-swell.flac",
    layer: "humS4",
    from: S4_BEATS.generationFrom,
    durationInFrames: S5_IN + 30 - S4_BEATS.generationFrom,
    breaks: [
      [0, 0],
      [180, 1],
      [S5_IN + 30 - S4_BEATS.generationFrom, 0], // crossfades out as hum-dc fades in
    ],
    note: "Synth hum 90→118 Hz: charge pressure builds through S4 (storyboard: rises in pitch as charge accumulates).",
  },
  {
    id: "hum-dc",
    file: "audio/p5/hum-dc.flac",
    layer: "humS5",
    from: S5_IN - 30,
    durationInFrames: HARD_CUT - (S5_IN - 30),
    breaks: [
      [0, 0],
      [30, 1],
    ],
    note: "Steady 100 Hz hum — the voice of DC. Removed hard on the cut so S6 can feel airless.",
  },
  {
    id: "hum-detune",
    file: "audio/p5/hum-detune.flac",
    layer: "humS6",
    from: S6_IN,
    durationInFrames: S7_IN - S6_IN,
    breaks: constVol(0.7),
    note: "The DC hum kept running 45 ¢ flat, a fraction out of place, never resolving inside S6; its release is the switch-on.",
  },
  {
    id: "hum-ac",
    file: "audio/p5/hum-ac.flac",
    layer: "humS7",
    from: SWITCH_ON,
    durationInFrames: S8_IN - SWITCH_ON,
    breaks: [
      [0, 0],
      [24, 1],
    ],
    note: "Same hum, now AM at ~1.9 Hz (0.5×–1.5× amplitude, ≈ −6.0 to +3.5 dB about nominal): the sound IS the waveform — audible DC→AC at 55 s.",
  },
  {
    id: "s1-sub-rise",
    file: "audio/p5/filtered-sci-fi-riser.mp3",
    layer: "sfx",
    from: FLARE - f(MUSIC_STATES.s1RiserSyncMs),
    durationInFrames: f(3330),
    breaks: [
      [0, 0.15],
      [f(MUSIC_STATES.s1RiserSyncMs), 0.4],
      [f(MUSIC_STATES.s1RiserSyncMs) + 25, 0.1],
      [f(3330), 0],
    ],
    note: "Sub-bass rise landing on the 5.9 s light flare; start computed from the measured hit point (4.83 s vs storyboard's ~5.4 s — alignment over literal start).",
  },
  {
    id: "s1-flare-chime",
    file: "audio/p5/glockenspiel-chime.mp3",
    layer: "sfx",
    from: FLARE,
    durationInFrames: f(1420),
    breaks: constVol(0.4),
    note: "Soft glassy chime exactly on the light flare at 5.9 s.",
  },
  {
    id: "s2-grain",
    file: "audio/p5/cymbal-scrape.mp3",
    layer: "sfx",
    from: S2_MOTION.grazeFrom,
    durationInFrames: f(2780),
    breaks: constVol(0.14),
    note: "Granular stone-edge texture under the lattice, very low.",
  },
  {
    id: "s2-paper-tick",
    file: "audio/p5/paper-3.mp3",
    layer: "sfx",
    from: S2_MOTION.insetCaption,
    durationInFrames: f(550),
    breaks: constVol(0.45),
    note: "Dry paper tick on the wafer step of the inset strip.",
  },
  {
    id: "s3-reflect-tick",
    file: "audio/p5/digital-click.mp3",
    layer: "sfx",
    from: S3_BEATS.reflect,
    durationInFrames: f(220),
    breaks: constVol(0.45),
    note: "Metallic tick on the reflected photon.",
  },
  {
    id: "s3-transmit",
    file: "audio/p5/echoed-pitch-bend-sweep.mp3",
    layer: "sfx",
    from: S3_BEATS.transmit,
    durationInFrames: f(910),
    breaks: constVol(0.3),
    note: "Thin airy cue on the transmitted photon.",
  },
  {
    id: "s3-absorb-thump",
    file: "audio/p5/deep-bass-thump.mp3",
    layer: "sfx",
    from: S3_BEATS.absorb,
    durationInFrames: f(1260),
    breaks: constVol(0.5),
    note: "Warm low thump on absorption.",
  },
  {
    id: "s3-absorb-chime",
    file: "audio/p5/bright-bell-chime.mp3",
    layer: "sfx",
    from: S3_BEATS.absorb,
    durationInFrames: f(1320),
    breaks: constVol(0.4),
    note: "Glass chime paired with the absorption thump.",
  },
  {
    id: "s3-shimmer-1",
    file: "audio/p5/sparkle-1.mp3",
    layer: "sfx",
    from: S3_BEATS.firstElectron,
    durationInFrames: f(1180),
    breaks: constVol(0.3),
    note: "First electron release — lowest of three rising shimmers.",
  },
  {
    id: "s3-shimmer-2",
    file: "audio/p5/glassy-shimmer.mp3",
    layer: "sfx",
    from: S3_BEATS.cascadeFrom,
    durationInFrames: f(1640),
    breaks: constVol(0.32),
    note: "Second shimmer, pitched above the first.",
  },
  {
    id: "s3-shimmer-3",
    file: "audio/p5/crystal-shimmer.mp3",
    layer: "sfx",
    from: S3_BEATS.cascadeFrom + 30,
    durationInFrames: f(3320),
    breaks: constVol(0.35),
    note: "Third shimmer tops the ascending cascade gesture.",
  },
  {
    id: "s4-band-sweep",
    file: "audio/p5/airy-sweep-pan.wav",
    layer: "sfx",
    from: S4_BEATS.separationFrom - f(MUSIC_STATES.sweepSyncMs),
    durationInFrames: f(3160),
    breaks: [
      [0, 0.15],
      [f(MUSIC_STATES.sweepSyncMs), 0.4],
      [f(MUSIC_STATES.sweepSyncMs) + 50, 0.1],
      [f(3160), 0],
    ],
    note: "Soft directional sweep marking the carrier crossing the still band — not a percussive gate. Pan travel is baked into the derived asset (Remotion 4.0.551 Audio has no pan prop): equal-power −0.6 at audible onset → centre exactly on the crossing (hit 0.298 s) → +0.65 settling, see 06-audio-design §2/§4/§7.",
  },
  {
    id: "s4-terminal-click",
    file: "audio/p5/soft-ui-tap.mp3",
    layer: "sfx",
    from: S4_BEATS.voltage,
    durationInFrames: f(230),
    breaks: constVol(0.5),
    note: "Muted click when the terminals appear at 32.6 s.",
  },
  {
    id: "s4-ghost-thump",
    file: "audio/p5/deep-bass-thump.mp3",
    layer: "sfx",
    from: S4_BEATS.ghostFrom + S4_BEATS.ghostFade,
    durationInFrames: f(1260),
    breaks: constVol(0.38),
    note: "Felt sub-thump as the battery ghost resolves.",
  },
  {
    id: "s5-fizz",
    file: "audio/p5/digital-zap.mp3",
    layer: "sfx",
    from: S5_IN,
    durationInFrames: f(160),
    breaks: constVol(0.28),
    note: "Soft electrical fizz as the contacts pick up current at 36.0 s.",
  },
  {
    id: "hit-flare-sub",
    file: "audio/p5/deep-sub-drop.mp3",
    layer: "sfx",
    from: FLARE,
    durationInFrames: f(1000),
    breaks: constVol(0.5),
    note: "Sub-bass hit #1 of 3 (5.9 s) on the first hard visual accent.",
  },
  {
    id: "hit-cut-sub",
    file: "audio/p5/sub-hit-short.wav",
    layer: "sfx",
    from: HARD_CUT,
    durationInFrames: f(2500),
    breaks: constVol(0.7),
    note: "Sub-bass hit #2 on the 45.0 s hard cut — trimmed from cinematic-sub-drop. Nothing softer is allowed here.",
  },
  {
    id: "hit-switch-sub",
    file: "audio/p5/sub-hit-short.wav",
    layer: "sfx",
    from: SWITCH_ON,
    durationInFrames: f(2500),
    breaks: constVol(0.75),
    note: "Sub-bass hit #3 with the bed/percussion return on the inverter switch-on.",
  },
  {
    id: "s7-switch",
    file: "audio/p5/toggle-switch.mp3",
    layer: "sfx",
    from: SWITCH_ON,
    durationInFrames: f(310),
    breaks: constVol(0.55),
    note: "Mechanical toggle under the sub hit — the box actually switches.",
  },
  {
    id: "s7-riser",
    file: "audio/p5/ascending-space-sweep.mp3",
    layer: "sfx",
    from: SWITCH_ON - f(MUSIC_STATES.riserSyncMs),
    durationInFrames: f(4580),
    breaks: [
      [0, 0.25],
      [f(MUSIC_STATES.riserSyncMs), 0.6],
      [f(MUSIC_STATES.riserSyncMs) + 30, 0.15],
      [f(4580), 0],
    ],
    note: "The deep inhale from ~54.4 s; hit point lands exactly on 55.0. Also stands in for the charge-up tone resolving into hum-ac.",
  },
  {
    id: "s7-bloom",
    file: "audio/p5/warm-piano-bell.mp3",
    layer: "sfx",
    from: S7_BEATS.drawFrom + Math.round(S7_BEATS.periodFrames / 4),
    durationInFrames: f(3900),
    breaks: constVol(0.28),
    note: "Warm bloom on the first crest of the drawn sine.",
  },
  {
    id: "s8-lamp-click",
    file: "audio/p5/light-switch-click.mp3",
    layer: "sfx",
    from: S8_ZONES.lamp,
    durationInFrames: f(180),
    breaks: constVol(0.6),
    note: "Dry mechanical lamp switch on the zone illumination at 65.4 s.",
  },
  {
    id: "s8-resolve-bell",
    file: "audio/p5/reverberant-synth-bell.mp3",
    layer: "sfx",
    from: RESOLVE,
    durationInFrames: CLOSING_FADE.from - RESOLVE,
    breaks: [
      [0, 0.38],
      [140, 0.1],
      [CLOSING_FADE.from - RESOLVE, 0],
    ],
    note: "The warm sustained major chord at 69.2 s, decaying under the closing line.",
  },
  {
    id: "s8-resolve-sub",
    file: "audio/p5/muffled-sub-drop.mp3",
    layer: "sfx",
    from: RESOLVE,
    durationInFrames: f(2610),
    breaks: [
      [0, 0.5],
      [f(2610), 0.2],
    ],
    note: "Low resolving sub-tone; ends before the closing fade.",
  },
];

export const cueVolume = (cue: AudioCue, localFrame: number): number => {
  if (cue.breaks.length === 1) return cue.breaks[0][1];
  return interpolate(localFrame, cue.breaks.map(([x]) => x), cue.breaks.map(([, y]) => y), {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

export const validateAudioCues = (): void => {
  const errors: string[] = [];
  const hits = AUDIO_CUES.filter((c) => c.id.startsWith("hit-")).map((c) => c.from);
  for (const cue of AUDIO_CUES) {
    if (cue.from < 0 || cue.from + cue.durationInFrames > TOTAL_FRAMES) {
      errors.push(`cue ${cue.id} out of bounds`);
    }
    if (cue.durationInFrames <= 0) errors.push(`cue ${cue.id} has no length`);
    if (cue.breaks.length === 0) errors.push(`cue ${cue.id} has no volume`);
    if (cue.breaks.some(([x, y]) => y < 0 || y > 1 || x < 0 || x > cue.durationInFrames)) {
      errors.push(`cue ${cue.id} has out-of-range break values`);
    }
    for (let i = 1; i < cue.breaks.length; i += 1) {
      if (cue.breaks[i][0] <= cue.breaks[i - 1][0]) {
        errors.push(`cue ${cue.id} volumeBreaks not strictly increasing`);
        break;
      }
    }
    for (const other of AUDIO_CUES) {
      if (other === cue || other.layer !== cue.layer || other.id <= cue.id) continue;
      if (!SUSTAIN_LAYERS.includes(cue.layer)) continue;
      const overlap = cue.from < other.from + other.durationInFrames && other.from < cue.from + cue.durationInFrames;
      if (overlap) errors.push(`layers collide: ${cue.id} / ${other.id}`);
    }
    if (cue.layer === "pulse") {
      const beatEnd = BEAT.from + BEAT.durationInFrames;
      if (cue.from < beatEnd && cue.from + cue.durationInFrames > BEAT.from) {
        errors.push(`pulse cue ${cue.id} intrudes on the protected beat`);
      }
    }
  }
  if (JSON.stringify(hits) !== JSON.stringify([FLARE, HARD_CUT, SWITCH_ON])) {
    errors.push(`sub hits must land exactly on ${FLARE}/${HARD_CUT}/${SWITCH_ON}, got ${hits.join("/")}`);
  }
  const pad = AUDIO_CUES.find((c) => c.layer === "pad");
  if (!pad || pad.from > BEAT.from || pad.from + pad.durationInFrames < BEAT.from + BEAT.durationInFrames) {
    errors.push("pad must carry the beat (house tone + decaying chord)");
  }
  const sweep = AUDIO_CUES.find((c) => c.id === "s4-band-sweep");
  if (!sweep || sweep.file !== "audio/p5/airy-sweep-pan.wav") {
    errors.push("s4-band-sweep must use the derived panned asset (front-ward travel baked in)");
  }
  if (errors.length > 0) throw new Error(`audio cue validation failed:\n${errors.join("\n")}`);
};

validateAudioCues();

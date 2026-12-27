# 04 — Asset List

**Status: reviewed 2026-12-25; corrections applied 2026-12-26 (+ follow-up); fonts wired 2026-12-27 (P4); audio assets selected and wired 2026-12-27 (P5, §7).** Updated for the corrected S4 visual (a static field band with the pair separating), the S7 percussion direction, the illustrative AC waveform, a payoff reworded to a **conditional** grid feed (133 words), and the Remotion Free-Licence check **pinned to the 4.0.551 terms** with the 5.0 headcount change noted for any future upgrade. Nothing on this list beyond FNT-1/2/3 (wired in P4, see `public/fonts/README.md`) and the §7 audio package (installed in P5 under `public/audio/p5/`, CC0 bundle + synthesis) has been acquired; everything still marked **DECIDE** needs your call before work starts.

---

## 0. Ground rules for this asset set

1. **Zero external footage.** No stock clips, no AI video, no photography. Every pixel of S1–S8 is drawn as vector/SVG + CSS in React, which is what keeps eight very different scenes looking like one film.
2. **Everything local at render time.** Fonts, audio and images live in `public/` and are loaded via `staticFile()`. The render must succeed with the network off.
3. **No package installs without approval.** Items in §2 are the only candidate additions and each is marked optional.

---

## 1. Project configuration changes (code, not assets — listed so nothing is missed later)

| ID | Item | Current | Target |
|---|---|---|---|
| CFG-1 | Composition id | `MyComp` | `SolarExplainer` |
| CFG-2 | Width × height | 1280 × 720 | 1920 × 1080 |
| CFG-3 | fps | 30 | 30 *(D1 recorded: 30 fps is final; the 60 fps alternate is withdrawn)* |
| CFG-4 | durationInFrames | 60 | **2250** |
| CFG-5 | Root registration | stub returns `null` | scene `Track` with explicit `from` / `durationInFrames` per scene |
| CFG-6 | Scene components | none | 8 scene components + shared primitives (§4) |
| CFG-7 | `remotion.config.ts` | jpeg stills, rspack, overwrite | unchanged; add `Config.setEntryPoint` only if needed |
| CFG-8 | Props schema | `type Props = {}` | `zod` schema per scene for Studio-editable text/timing, if interactivity is wanted |

Existing: Remotion `4.0.551`, React `19.3.1`, `@remotion/cli`, TypeScript `5.9.3`, `npm run lint` = `eslint src && tsc`.

**Licence — checked against the official terms for the pinned version; no paid licence required for this project.** The installed **Remotion 4.0.551** runs under its **Free License** (version-pinned [LICENSE.md at tag v4.0.551](https://github.com/remotion-dev/remotion/blob/v4.0.551/LICENSE.md)). Under those 4.x terms the eligible groups are *"an individual"*, *"a for-profit organization with up to 3 employees"* and *"a non-profit or not-for-profit organization"*, and the allowed-use clause grants any eligible person the right *"to use the software non-commercially or commercially for the purpose of creating videos and images."* This film is made by a single individual for a monetised YouTube channel — squarely inside that grant — so **4.0.551**'s Free License covers the commercial publish and **no Company License is needed at this version**. **Scope this conclusion to 4.0.551; do not reuse it as a standing rule.** From **Remotion 5.0** the free-use cut-off is a **headcount of 4 or more**, and **contractors, freelancers and founders count toward that headcount** — so the 4.x "≤3 employees" wording is not a general test ([5.0 licence changes](https://www.remotion.dev/docs/license/5-0-changes)). No 5.0 upgrade is planned before publish; if one happens, re-check eligibility then. General terms: [remotion.dev/docs/license](https://www.remotion.dev/docs/license).

## 2. Candidate package additions — all optional, all need approval

| ID | Package | Why | Verdict |
|---|---|---|---|
| DEP-1 | `@remotion/transitions` | `fade()` / `slide()` between scenes | **Not needed.** The only true dissolve is S7→S8, 45 frames (1845–1890) authored inside S7's own tail; hand-rolling it keeps the 2250-frame sum exact with no overlap subtraction. |
| DEP-2 | `@remotion/google-fonts` | convenience font loading | **Avoid.** It fetches at runtime/bundle time; prefer local files (FNT-1/2). |
| DEP-3 | `@remotion/paths` | stroke animation along a path (sine wave, wire) | **Optional, low value.** SVG `stroke-dasharray` driven by `useCurrentFrame()` does it. |
| DEP-4 | `zod` + `@remotion/zod-types` | editable props in Studio | **Optional** — recommend yes if you want to retune timings in Studio without code. |
| DEP-5 | `@remotion/media-utils` | waveform/loudness inspection of the VO | **Optional**, useful only for conforming to the recorded read. |

No Elements library install is proposed — reusable components here are specific to this film's look, and pulling in a component kit is the fastest route to the generic-explainer look the brief rules out.

---

## 3. Design tokens (build first; everything else consumes them)

| ID | Token | Value |
|---|---|---|
| TOK-1 | `palette` | the 14 colours in [01-creative-brief.md](./01-creative-brief.md) §4 |
| TOK-2 | `type` | Newsreader display 84/110/140 px; Plex Sans label 48/44 px; decorative 40/36 px |
| TOK-3 | `ease` | `EASE_OUT_EXPO` = cubic-bezier(0.16,1,0.3,1); `EASE_IN_OUT_SOFT` for loops; no default `ease-in-out` |
| TOK-4 | `safe` | 80 px sides, 100 px top/bottom at 1080p |
| TOK-5 | `grain` | 3–4 % animated noise, seed-per-frame, overlay blend |
| TOK-6 | `glow` | halation radius/opacity curve, warm lights only |
| TOK-7 | `electron` | radius 7 px @1080p, trail 12–18 frames, `#4FD1E3` → `#7FF3FF` |
| TOK-8 | `timeline` | the 8-scene frame table from [03-storyboard.md](./03-storyboard.md) — one exported constant, never hardcoded twice |

---

## 4. Art assets to build (all original vector components)

| ID | Component | Used in | Complexity | Notes |
|---|---|---|---|---|
| ART-1 | `HouseExterior` (roof, panels, sun, sky gradient, motes) | S1, S8 | High | Must be reusable at dawn **and** dusk from one prop set; region-neutral modern house, no local architectural cues (brief D4) |
| ART-2 | `SiliconLattice` (3 parallax planes of nodes+bonds) | S2, S3, S4 | High | Deterministic generation from a seed; shimmer ≤ 0.5 % |
| ART-3 | `PhotonBeam` + `PhotonImpact` (reflect / transmit / absorb) | S3 | High | Three outcomes, one component, mode prop |
| ART-4 | `Electron` + `ElectronTrail` | S3, S4, S5, S7 | Medium | TOK-7; the film's character. Also renders the unlabelled amber **pair partner** (hole glyph, same radius, `#FFD27A` outline) used only in S4 beat 1 — one component family, no new asset |
| ART-5 | `CellCrossSection` (front layer, back layer, field band, contacts) | S4, S5 | High | The **static field-band gradient** (beat 2 — a fixed spatial slope that never moves, scrolls or flows), pair generation (beat 1) and the front-face collection gradient (beat 3) live here; beat 2 animates the electron and its gap apart toward **opposite faces** while the band itself stays put. A still slope, not a gate: no bounce, no refusal, no valve gesture, nothing flowing |
| ART-6 | `ContactGrid` (grid-like front lines) | S4, S5 | Medium | Per DOE "grid-like lines on a solar cell" |
| ART-7 | `WireFlow` + `ElectronShuffleStrip` | S5, S7 | Medium | The back-and-forth oscillator strip |
| ART-8 | `WaveformDc` / `WaveformAc` (stroked SVG paths) + one shared zero axis | S5, S6, S7 | Medium | Sine must ease at crests. S6 draws **both** traces on the same axis for the supply comparison — reuse, not a new component. No frequency, no Hz, no time ticks — the AC sine is an **illustrative** shape, not a frequency-accurate simulation |
| ART-9 | `InverterBox` (+ LED) | S6, S7 | Low | Only cool object in warm scenes |
| ART-10 | `RoomInterior` (appliance wall, fridge, lamp, router) | S6 | High | The DC/AC **shape-comparison overlay** lives here. No plug, socket or adapter geometry anywhere; any outlet face stays generic and out of focus (brief D4) |
| ART-11 | `HouseCutaway` + `CircuitOverlay` (3 zones) | S8 | High | Zone illumination timings 64.2/65.4/66.6 |
| ART-12 | `GridLineOut` (pole + substation silhouette) | S8 | Low | Distant, silhouette only — no utility branding, region-neutral pole style (brief D4) |
| ART-13 | `SandIngotWaferCell` inset chain | S2 | Medium | 4 icons, one strip |
| ART-14 | `BatteryGhost` (AA outline + terminals) | S4 | Low | Aligns with the cell's `+`/`−` |
| ART-15 | `GrainOverlay`, `Vignette`, `Halation` | all | Medium | Global finish pass |
| ART-16 | `LabelLowerThird` + `MicroDiagram` | S2–S8 | Low | One shared anchor; enforces TOK-4 |
| ART-17 | `EndCard` slot | — | — | **Withdrawn — D5 recorded: no end card.** Row kept so the decision stays auditable; frames 2232–2250 belong to the fade |

## 5. Typography files

| ID | Asset | Licence | Action |
|---|---|---|---|
| FNT-1 | **Newsreader** — Regular, Medium, Semibold + italic | SIL OFL 1.1 | **done 2026-12-27** — variable latin woff2 in `public/fonts/`, 400–600 registered; italic deferred by owner (S8 closing line is text-free), one row in `src/fonts.ts` to enable |
| FNT-2 | **IBM Plex Sans** — Medium, Semibold | SIL OFL 1.1 | **done 2026-12-27** — variable latin woff2, 500–600 registered; text at 400 resolves to Medium 500 (owner-accepted), confirmed legible in QA stills |
| FNT-3 | Fallback stack (system sans) | — | **done** — stacks retained in `tokens.ts`. Two distinct cases: *out-of-subset glyphs* (e.g. `→`) intentionally paint from this fallback; a *font-loading failure* never falls back silently in CLI renders (`cancelRender` hard stop) and shows an alert banner + console error in preview, where `delayRender` is a documented no-op |
| ALT | Fraunces + Inter, if Newsreader reads too literary | OFL | not taken — Newsreader renders as approved in P4 QA |

Fonts load from `public/fonts/` via `staticFile()` + the CSS Font Loading API in `src/fonts.ts`; the `delayRender`/`continueRender`/`cancelRender` gate governs the render paths (it is a documented no-op in Studio/Player, where readiness is covered by local load ordering — see `src/fonts.ts` header). Verified 2026-12-27 to render identically with external DNS resolution blocked. No Google Fonts `<link>`, no network font access at render time. Provenance + hashes: `public/fonts/README.md` (acquisition channel — gstatic CDN download — is implementer-chosen, pending owner ratification).

## 6. Narration audio

| ID | Item | Spec | Status |
|---|---|---|---|
| VO-1 | Final narration, 133 words | 48 kHz / 24-bit WAV mono, dry, one stem per scene + full take, ≥3 takes for S1 and S8 | **OPEN — D2 recorded: no provider selected yet.** Human VO remains the intent for the master |
| VO-2 | Timing export | JSON/TextGrid word-level in/out points | required to conform scene boundaries |
| VO-3 | Temp TTS read — **the planned path for the first preview (D2)** | placeholder at 2.22 w/s over the 133-word script | for layout and conform only; **must not reach a published export** |

## 7. Music & sound design

**D3 resolved 2026-12-27 (P5):** audio sources selected from the installed local
SoundKit CC0 bundle plus in-project synthesis — see `production/06-audio-design.md`
for the full cue sheet, licence manifest (`public/audio/p5/SELECTED.json`) and the
recorded deviations. Birds, dog and the S5 water-flow bed were deliberately
omitted (06 §7).

| ID | Asset | Where | Spec | Status |
|---|---|---|---|---|
| MUS-1 | Single score bed, 75.0 s | all | Three states: sparse tone → pulse → drop at 45.0 → re-entry at 55.0 → resolution at 69.2. Delivered as stem + full mix | **SELECTED** — pad `field-of-dreams` + gated pulse `now-thats-automation` (CC0); states via volume automation (06 §1); stem + full mix satisfied by per-layer cue architecture (06 §9) |
| SFX-1 | Wind, distant birds, rooftop creak | S1, S8 | ambience loop | **SELECTED (partial)** — synthesized `wind.flac`; birds omitted by decision (06 §7) |
| SFX-2 | Granular "stone" texture + crystal chimes | S2 | | **SELECTED** — `cymbal-scrape` grain, `glockenspiel-chime`, `paper-3` tick |
| SFX-3 | Photon reflect tick / transmit whoosh / absorb thump+chime | S3 | 3 variants, pitched | **SELECTED** — `digital-click` / `echoed-pitch-bend-sweep` / `deep-bass-thump` + `bright-bell-chime` |
| SFX-4 | Electron release shimmer (ascending set) | S3 | | **SELECTED** — `sparkle-1` → `glassy-shimmer` → `crystal-shimmer` |
| SFX-5 | Rising electrical hum + a soft **directional sweep** per crossing of the field band + terminal click | S4 | the sweep pans and pitches front-ward; no percussive gate | **SELECTED** — synth `hum-swell` (90→118 Hz) + derived `airy-sweep-pan.wav` (hit-aligned, pan travel baked in — P5 review round) + `soft-ui-tap` |
| SFX-6 | Steady DC hum, water-flow bed | S5 | | **SELECTED (partial)** — synth `hum-dc`; water bed omitted by decision (06 §7) |
| SFX-7 | Room tone + the DC hum held a fraction **detuned** against it | S6 | the detune never resolves inside the scene | **SELECTED** — synth `room-tone` + `hum-detune` (−45 ¢) |
| SFX-8 | Charge-up riser → modulating mains hum | S6→S7 | amplitude must track the sine; this is where the detune resolves | **SELECTED** — `ascending-space-sweep` riser (hit on 55.0) + synth `hum-ac` (AM 1.9 Hz) |
| SFX-9 | Lamp switch click, fridge compressor, dog | S8 | | **SELECTED (partial)** — `light-switch-click`; fridge inside `room-tone`; dog omitted by decision |
| SFX-10 | Sub-bass hits on the 3 hard cuts (5.9 / 45.0 / 55.0) | — | | **SELECTED** — `deep-sub-drop` + `sub-hit-short` (trimmed `cinematic-sub-drop`), frame-exact 177/1350/1650 |
| MIX-1 | Final mix | — | −14 LUFS integrated, ≤ −1 dBTP true peak | **owned by the P7 final-export stage** (P6 is visual-only; P5 ships a −21.7 LUFS / −3.6 dBTP pre-master, 06 §8) |

## 8. Not needed (explicitly)

- Stock footage, photo licences, AI image or video generation
- 3D models / a 3D renderer — all depth is faked with parallax planes
- Captions/subtitle files (deliberately no burned-in subtitles; per-scene labels only)
- Any network call at render time

---

## 9. Build order once this document is approved

| Phase | Deliverable | Gate before next |
|---|---|---|
| P0 | CFG-1…CFG-5, TOK-1…TOK-8, empty scene shells | Studio opens, 2250-frame timeline visible, correct 1080p |
| P1 | S1 + S8 exteriors, VO-3 temp read placed | the dawn/dusk rhyme reads on first preview |
| P2 | S2–S5 mechanism scenes + ART-2/3/4/5/6 | the chain reads with sound off: pair struck → the two halves pulled apart to opposite faces by the static band → collected at the contacts → loop closed. No gate, no bounce, no moving band |
| P3 | S6–S7 + waveforms | the 45.0 s turn lands, and the mismatch reads as two **supply shapes on one axis** — not a fitting that will not go in |
| P4 | FNT-1/2 wired, all labels typeset | text passes the 84/44 px + safe-area checks |
| P5 | MUS-1 + SFX pass, VO-1 conform to scene boundaries | runtime returns to exactly 2250 after conform |
| P6 | Grain/halation/vignette finish (visual only — no audio edits) | acceptance criteria §10 of the brief checked one by one |
| P7 | Final export incl. MIX-1 mastering (−14 LUFS / ≤ −1 dBTP, loudness and true peak handled together) and render | **only on your explicit request** |

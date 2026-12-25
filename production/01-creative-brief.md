# 01 — Creative Brief

**Status: DRAFT — awaiting approval.** Nothing below this line is committed until reviewed.

---

## 1. Project snapshot

| Field | Value |
|---|---|
| Working title | *How Does Sunlight Become Electricity?* |
| Channel / series | Solar Explainer (episode 1) |
| Runtime | exactly 75.00 s |
| Format | 1920×1080, 16:9 landscape, YouTube |
| Frame rate | **30 fps → 2250 frames** (60 fps / 4500 frames is the alternate; see §9) |
| Language | English, single narrator |
| Audience | Adults with no technical background; curious, not hostile |
| Watch context | Feed-recommended and embedded; ~5 s to earn the next 70 |
| Current repo state | Scaffolded Remotion 4.0.551 project; [src/Composition.tsx](file:///C:/projects/youtube-generator/solar-explainer/src/Composition.tsx) is still the `MyComp` / 1280×720 / 60-frame stub. No video code written yet. |

---

## 2. Thesis (the throughline)

Sunlight does not "turn into" electricity in some vague industrial way. There is one precise, physical, invisible handoff — a photon knocks an electron loose, and the cell's whole job is to give that electron **somewhere to go**.

Every scene answers one question and hands off to the next:

1. Light arrives → 2. it meets a semiconductor → 3. electrons break free → 4. they can only go one way → 5. that flow is DC → 6. but the house needs the other kind → 7. the inverter flips it → 8. the light comes on.

**If a scene does not advance that chain, it is cut.**

---

## 3. Tone

Premium educational documentary — the feel of a well-made 2-minute segment from a science channel with a real art department, not a text-to-video explainer.

References for *feel only* (not for copying footage):

- **Kurzgesagu-level clarity** — one idea per frame, patient pacing, no filler.
- **Vox / Wendover motion-graphic language** — flat, confident vector shapes with real depth staging, and a strong single focal object.
- **Early Apple "Designed by Apple in California" spot** — restraint, long holds, sound doing half the work.
- **BBC Earth science inserts** — warm light treated as a *physical character* with weight and rhythm.

Three rules that produce most of that feel:

1. **Every shot has a point of view.** The camera is a person leaning in, not a slideshow advancing.
2. **Sound carries the transitions.** Cuts land on a beat of music or an effect, never on a dead frame.
3. **Silence is a tool.** ~22 % of the runtime is narration-free. The last 5 seconds are half pause.

---

## 4. Look bible

**Palette** (all light sources warm, all electricity cool; the film's colour argument is warm → cool → warm):

| Role | Hex | Where |
|---|---|---|
| Ink / void | `#0A1118` | base background, letterbox-free |
| Deep blue-grey | `#101B26` | sky, shadow, room walls |
| Silicon node | `#2E4257` | lattice atoms |
| Silicon edge | `#46647F` | lattice bonds |
| Sun core | `#FFE9B8` | highlights, photon heads |
| Photon amber | `#FFD27A` | beams, flares |
| Sun body | `#FFB347` → `#FF8C42` | gradient, never flat |
| Electron cyan | `#4FD1E3` | the characters of the film |
| Electron glow | `#7FF3FF` | trails, blooms |
| n-side tint | `#2A6F7B` | top treated layer |
| p-side tint | `#7A4B2A` | bottom treated layer |
| AC amber | `#FFC96B` | post-inverter current, window light |
| Paper text | `#F4F1EA` at 86 % | all on-screen type (never pure white) |

**Typography**

- Display / emotional lines: **Newsreader** (SIL OFL) — semibold, italics permitted for the closing line. High contrast, humanist, reads "documentary" rather than "dashboard".
- Labels / technical tags: **IBM Plex Sans** (SIL OFL) — medium, uppercase, +0.08 em tracking, small (see sizing below).
- Both must be shipped as local files under `public/fonts/` and loaded with `staticFile()` + `@font-face`. No network font fetches at render time.
- Alternate pairing if Newsreader feels too literary: **Fraunces + Inter**.

**Texture & finishing**

- Fine animated film grain (~3–4 %) over the whole film, including the macro scenes — this is what stops vector art looking weightless.
- Halation and soft bloom on light sources only. No glow on text, no glow on wires.
- Subtle vignette; lens breathing on the two exterior shots.
- Deep-background star/dust motes only in scene 1.

**Motion rules**

- No constant-speed movement. Long ease-outs (`cubic-bezier(0.16, 1, 0.3, 1)` family); slow in, quicker out.
- Camera drift ≤ 6 % of frame height per second. Pushes are slow; only the scene-1 dive accelerates.
- Photons arrive on an **irregular** rhythm (quantum, not a metronome). Electrons have slight inertia and a 12–18 frame fading trail.
- One focal element per scene. Everything else is at ≤ 60 % contrast.
- Banned: bouncing/overshooting text, word-by-word karaoke captions, gradient-filled type, spinning 3D lens flares, default `ease-in-out` on everything.

---

## 5. Narrative structure (three acts in 75 s)

| Act | Scenes | Time | Job |
|---|---|---|---|
| I — The promise | S1 | 0–7 s | State the impossible-sounding fact; make the viewer want the mechanism |
| II — The mechanism | S2–S5 | 7–45 s | Light → semiconductor → freed electron → one-way flow → DC |
| III — The twist & payoff | S6–S8 | 45–75 s | "The house can't use this" → inverter → AC → the lights come on |

The turn at **45.0 s** is the spine of the film: Act II resolves and Act III opens on the same word ("But"), on a hard cut, with the music dropping out. If that beat does not land, the film is flat.

---

## 6. Sound direction

- **One music bed, three states.** Sparse sustained low tone (S1) → adds a pulse as electrons appear (S2–S5) → drops to a single held note at 45.0 s → re-enters with percussion on the inverter switch-on (S7) → resolves to a warm major chord over the dusk house (S8), decaying into room tone.
- **The current has a voice.** DC = steady low hum. AC = the same hum modulating back and forth. The audience should *hear* the difference at 55 s without being told.
- **Signature effects:** photon reflection (dry metallic tick), absorption (warm thump + glass chime), electron release (short rising shimmer), junction (soft valve click), lamp switch (real click, dry).
- **Deliberate silence** 68.1–69.8 s in S8 — no narration, no percussion, just the house lighting up. The closing line then lands in an almost empty mix.
- Target loudness for the finished master: −14 LUFS integrated, true peak ≤ −1 dBTP (YouTube normalisation).

---

## 7. On-screen text policy

- Text is a **label**, never a subtitle. The narration is never repeated on screen.
- Maximum one label group on screen at a time; two scenes (S3, S8) are label-free by design.
- Safe area at 1920×1080: key text ≥ 80 px from left/right edges, ≥ 100 px from top/bottom.
- Minimum sizes at 1080p: main headline **84 px**, important supporting text **44 px**. Labels stay near or above the 44 px floor — small technical captions are the most common way a premium video looks cheap.
- Labels fade in over 8–10 frames, hold, fade out over 8 frames. No slides, no pops.
- Lower-third block is anchored bottom-left for the whole film; it does not move around.

---

## 8. What this film will not do

- No stock footage, no AI-generated video clips, no real-person b-roll. Everything is procedurally drawn so the 8 scenes share one visual grammar.
- No invented statistics. No efficiency %, payback period, cost, CO₂ savings, or grid frequency in the narration (see [05-research-sources.md](file:///C:/projects/youtube-generator/solar-explainer/production/05-research-sources.md) §4).
- No "Have you ever wondered…", "In today's world…", "Let's dive in", or "the answer may surprise you".
- No up-selling, no channel platitudes, no subscribe card over the closing line.
- No claim that solar is "clean/cheap/better than fossil fuels" — this film is mechanism only.

---

## 9. Decisions needed from you

| # | Decision | Recommendation |
|---|---|---|
| D1 | 30 fps vs 60 fps | **30 fps.** Motion is slow and cinematic; 60 fps doubles render time for little gain at 1080p. |
| D2 | Narration source | Human VO talent is strongly preferred for the documentary feel. If a TTS placeholder is used for timing, it must be replaced before publication. |
| D3 | Music/SFX licensing | Original commissioned, or a track you already hold a licence for. Nothing is sourced or downloaded until you approve. |
| D4 | House look | Generic, region-ambiguous gable roof, no brand visible. Any locale-specific cues (net metering, meters, utility pole style)? |
| D5 | End card | Last 0.8 s held for a subscribe/next-video card, or a clean fade with no card? |
| D6 | Accuracy simplification | S4 says "voltage, like a battery" (an analogy straight from EIA). Keep, or drop the simile? |

---

## 10. Acceptance criteria

1. Total runtime is exactly 2250 frames at 30 fps; no scene boundary drifts.
2. Narration is 120–140 words and fully intelligible on first listen without captions.
3. Every technical statement maps to a source line in `05-research-sources.md`.
4. A viewer with no background can restate the chain (light → electrons → DC → inverter → AC → home) after one watch.
5. The first 5 seconds contain no title card, no logo, no channel ident.
6. Studio preview runs at full frame rate; no console errors during render; `npm run lint` clean.
7. All assets are local to the repo — the render works with the network off.

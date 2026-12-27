# 06 — Audio design, cue sheet and provenance (P5)

Status: **implemented, pending owner listening review**. Phase scope: sound
design, selected assets, cue map and Remotion integration. Final mastering to
the MIX-1 spec (−14 LUFS / ≤ −1 dBTP) is **owned by the P7 final-export
stage** — P6 is visual-only and performs no audio edits. The pre-master ships
at −21.7 LUFS / −3.6 dBTP (§8); a uniform lift to −14 LUFS would add ≈ +7.7 dB
(→ ≈ +4.1 dBTP before limiting), so P7 mastering must handle loudness **and**
true peak together, not just volume. Keeping headroom also lets a future
narration conform duck into the bed without re-gaining the music (see §6).

## 1. Why the mix sounds the way it does

Narrative arc (brief §5/§6, storyboard sound lines): the score follows
sunlight → charge → DC → mismatch → AC → home.

- **One identity, not a playlist.** A single pad bed (`field-of-dreams`, CC0,
  84.6 s seamless loop, measured −16.4 LUFS) carries the whole 75 s; its four
  states are pure volume automation — nothing is re-rendered or faded in the
  file. The warmth of the pad is what lands the S8 dusk resolution.
- **Pulse is its own layer.** The storyboard needs a heartbeat from 10.0 s, a
  total stop at 45.0 s and a hard stop at 67.7 s for the beat. No stock bed
  can do that surgically, so percussion is a separate gated layer
  (`now-thats-automation`, "steady pulse", loopable). This realises the
  brief's *one bed, three states* as *one bed + one gated pulse layer* — the
  implementation deviation is deliberate and recorded here.
- **The 45.0 s cut is frame-exact and unadorned.** Pad B→C step and both pulse
  layers end at frame 1350; the only sound crossing it is the hard sub-bass
  hit (`sub-hit-short.wav`, trimmed cinematic-sub-drop) landing **on** 1350 —
  no whoosh, no reverb tail, no crossfade (storyboard: "Nothing softer is
  allowed here").
- **The current has a voice.** S4: synth hum glides 90→118 Hz as charge
  accumulates. S5: steady 100 Hz (DC). S6: the same hum kept 45 ¢ flat over
  domestic room tone — unresolved, out of place. S7: the resolution. Same hum,
  amplitude-modulated at ~1.9 Hz (0.5×–1.5× amplitude, ≈ −6.0 to +3.5 dB about
  nominal — the equation is `1 + 0.5·sin`, not symmetric ±6 dB) — the sound
  *is* the drawn waveform.
- **The beat stays alive but quiet.** 2031–2076 carries exactly what the brief
  says: house tone (room bed) and the decaying chord (pad at 0.40 → resolving
  bell), with all percussion structurally excluded (validated in code, §5).
- **Effects mark science, not cuts.** The photon triad (tick / thin transmit /
  thump+chime) and the three-step ascending shimmer teach the cascade; the
  field-band crossing gets a soft directional sweep (airy-sweep, hit-point
  aligned) because the brief forbids a percussive gate. The three sub hits
  exist only on the film's three hard visual accents (5.9 / 45.0 / 55.0 s).

## 2. Sound sources & licence

All bundled assets are CC0 from the installed SoundKit bundle
(`public/audio/soundkit-cc0/`, soundza/soundkit @ c9ec55f) — no attribution
required; `LICENSE-AUDIO` travels in `public/audio/p5/`. Per-asset SHA-256,
measured duration and hit point (syncMs) are in
`public/audio/p5/SELECTED.json`; upstream `durationMs` is wrong for 88 of 250
assets and was not used. The 30 files needed by cues are branch content —
**22 bundled CC0 + 6 synthesized + 2 derived** (sub-hit-short, airy-sweep-pan);
the 43 MB bundle stays untracked (`.gitignore`).

The bundle contains no hum, drone, room tone or wind. Those six layers are
**synthesized in-project** (owner-approved route) by a deterministic
stdlib-Python script, seed 20261227, 48 kHz, then loudness-set to section
targets through audio-production (verified ops):

| Layer | Content | Target | Measured |
|---|---|---|---|
| `hum-dc.flac` | 100 Hz + 200/300 Hz stack, static | −33 LUFS | −32.9 |
| `hum-swell.flac` | same, pitch glide 90→118 Hz | −33 LUFS | −33.0 |
| `hum-detune.flac` | 100 Hz −45 ¢, static | −34 LUFS | −34.0 |
| `hum-ac.flac` | 100 Hz, AM 1.9 Hz, 0.5×–1.5× amplitude | −32 LUFS | −31.9 |
| `room-tone.flac` | lowpassed noise + 60/120 Hz fridge hum, LFO drift | −40 LUFS | −39.9 |
| `wind.flac` | leaky-integrated noise, 0.13 Hz gust LFO | −42 LUFS | −41.7 |

Generation code (kept here for provenance; run from a temp workspace, never in
the repo): `hum()` sums harmonics `(1, .45, .2)` at `amp 0.16`, optional AM
`1 + 0.5·sin(2π·1.9t)` and linear pitch sweep; `shaped()` one-pole lowpasses
white noise per channel (`a = exp(−2π·cutoff/SR)`), applies a slow amplitude
LFO and optional fridge sine, with 0.5–0.8 s edge fades. The exact script:
`solar-explainer-p5-audio/synth-p5.py` (scratch workspace) — deterministic, so
hashes in SELECTED.json reproduce.

## 3. Tooling provenance

Processing used the installed audio-production skill (v1.7.0) driving
ffmpeg-skill (v4.40.43) with the explicit `--ffmpeg-skill` pointer. Operations
were **independently validated in this environment before use**: TRIM, GAIN and
LOUDNESS_SET ran as a smoke test and outputs were re-measured with
media-analysis (target −30 LUFS achieved at −30.0; TRIM duration verified).
FADE_IN/FADE_OUT/STEREO/VOICE_CLEANUP/MATCH_REFERENCE remain unverified
(FFmpeg 9.1 capability-detection limitation) and were **not used** — every
fade in this mix is Remotion volume automation instead. All measurements come
from media-analysis (EBU R128, 4×-oversampled true peak).

## 4. Cue sheet (frames @ 30 fps; volumes are Remotion `Audio` multipliers)

| Cue | File | Frames | Seconds | Level | Behaviour / reason |
|---|---|---|---|---|---|
| pad-bed | pad-bed.mp3 | 0–2250 | 0.0–75.0 | 0.25→0.40→**0.12 @1350**→0.45 @1650→0.40 @2031→0.42 @2076→0.18 @2232→0 | one bed, four automated states; hard step at the cut |
| pulse S2–S5 | pulse-loop.mp3 | 300–1350 | 10.0–45.0 | 0→0.22 over 2 s | heartbeat enters with the lattice; stops dead on the cut |
| pulse S7 | pulse-loop.mp3 | 1650–2031 | 55.0–67.7 | 0.28 | returns on switch-on frame; hard stop at beat boundary |
| wind S1 | wind.flac | 0–210 | 0.0–7.0 | 0.5 | outdoor air bed (synth; birds omitted — see §7) |
| room S6 | room-tone.flac | 1350–1650 | 45.0–55.0 | 0→0.6 over 0.7 s | domestic airlessness replaces the electrical texture |
| room S8 | room-tone.flac | 1890–2250 | 63.0–75.0 | 0.6 | fridge hum under the closing line; carries the beat |
| wind S8 | wind.flac | 1890–2250 | 63.0–75.0 | 0.5→0 | callback to S1 |
| hum swell | hum-swell.flac | 810–1110 | 27.0–37.0 | 0→1→0 | rising pitch = rising pressure; crossfades into DC hum |
| hum DC | hum-dc.flac | 1050–1350 | 35.0–45.0 | 0→1 | voice of DC; hard removal at the cut |
| hum detuned | hum-detune.flac | 1350–1650 | 45.0–55.0 | 0.7 | a fraction flat, never resolves inside S6 |
| hum AC | hum-ac.flac | 1650–1890 | 55.0–63.0 | 0→1 | AM 1.9 Hz — audible DC→AC payoff |
| S1 sub rise | filtered-sci-fi-riser.mp3 | 145–245 | 4.83–8.17 | 0.15→0.40 @177→0 | hit-point alignment lands the rise on the 5.9 s flare |
| flare chime | glockenspiel-chime.mp3 | 177–220 | 5.9–7.33 | 0.4 | soft glassy chime exactly on the flare |
| S2 grain | cymbal-scrape.mp3 | 210–294 | 7.0–9.8 | 0.14 | granular stone texture under the lattice |
| S2 paper tick | paper-3.mp3 | 330–347 | 11.0–11.57 | 0.45 | dry tick on the wafer step |
| S3 reflect tick | digital-click.mp3 | 522–529 | 17.4 | 0.45 | metallic tick on reflection |
| S3 transmit | echoed-pitch-bend-sweep.mp3 | 588–616 | 19.6–20.53 | 0.3 | thin airy cue on transmission |
| S3 absorb ×2 | deep-bass-thump + bright-bell-chime | 642–680/682 | 21.4 | 0.5 / 0.4 | warm thump + glass chime on absorption |
| S3 shimmers ×3 | sparkle-1 / glassy-shimmer / crystal-shimmer | 726/747/777 | 24.2–29.23 | 0.30–0.35 | ascending gesture for electron release cascade |
| S4 band sweep | airy-sweep-pan.wav | 873–968 | 29.1–32.27 | 0.15→0.40 @882→0 | soft directional sweep marking the crossing; equal-power pan −0.6→+0.65 baked into the derived asset, crossing centre exactly on frame 882 |
| S4 terminal click | soft-ui-tap.mp3 | 978–985 | 32.6 | 0.5 | muted click when terminals appear |
| S4 ghost thump | deep-bass-thump.mp3 | 1002–1040 | 33.4–34.67 | 0.38 | felt, not heard-loud, as the battery resolves |
| S5 fizz | digital-zap.mp3 | 1080–1085 | 36.0 | 0.28 | contacts pick up current — single, restrained |
| **hit 1** | deep-sub-drop.mp3 | **177** | 5.9 | 0.5 | sub-bass on the first hard accent |
| **hit 2** | sub-hit-short.wav | **1350** | 45.0 | 0.7 | the film's hinge — nothing softer |
| **hit 3** | sub-hit-short.wav | **1650** | 55.0 | 0.75 | switch-on payoff |
| S7 toggle | toggle-switch.mp3 | 1650–1660 | 55.0 | 0.55 | mechanical truth under the hit |
| S7 riser | ascending-space-sweep.mp3 | 1631–1768 | 54.37–58.93 | 0.25→0.60 @1650→0 | the deep inhale from 54.4 s resolving on 55.0; doubles as the charge-up tone |
| S7 bloom | warm-piano-bell.mp3 | 1667–1784 | 55.57–59.47 | 0.28 | warm bloom on the first crest (drawFrom + period/4) |
| S8 lamp click | light-switch-click.mp3 | 1962–1968 | 65.4 | 0.6 | dry switch on the lamp zone illumination |
| S8 resolve bell | reverberant-synth-bell.mp3 | 2076–2232 | 69.2–74.4 | 0.38→0 | the warm major chord, decaying into room tone |
| S8 resolve sub | muffled-sub-drop.mp3 | 2076–2154 | 69.2–71.8 | 0.5→0.2 | low resolving sub-tone |

## 5. Code-level guarantees (`src/audio.ts`, validated on import)

- Every cue in [0, 2250]; volume breaks strictly increasing, within bounds.
- Sustained beds never overlap within their layer (pad, pulse, wind, room,
  humS4–humS7); point effects stack intentionally (thump+chime, riser under a
  hit, shimmer cascade).
- **No pulse cue may intrude on the beat** 2031–2076 — enforced, not hoped for.
- The pad must span the beat (house tone + decaying chord carry rule).
- The three sub hits land exactly on 177 / 1350 / 1650.
- `s4-band-sweep` must reference the panned derived asset, so the front-ward
  travel cannot silently regress.

## 6. Narration-free but VO-ready

No approved narration exists (asset list VO-1: OPEN; brief D2: temp TTS for
previews only, none may be invented). This mix is complete without a read and
reserves its place:

- `VO_WINDOWS` in `src/audio.ts` records the script §3 timing map (9 spans).
- Headroom: pad sits ≈ −24 LUFS in speaking scenes, pulse ≈ −26; a −16 LUFS
  narration at unity gains ~8 LU over the bed. A conform ducks pad+pulse by
  −4 dB (volume × 0.71) inside those windows; SFX/hum layers stay.
- The 45.0 s word "But" boundary, the 63.2–67.7 payoff window and the
  69.2–74.4 close are cue-aligned: narration conform must not move frames,
  only re-anchor lines within the existing windows (storyboard conform rule).

## 7. Deliberate omissions (owner-visible decisions)

- **Birds / dog**: no plausible CC0 source in the bundle and synthesis would
  be caricature; wind + fridge + street-bed carry the ambience instead.
- **Water-flow bed (S5)**: no asset read as water; the DC hum + metronomic
  pulse state the steadiness.
- **S2 "plucks sync to impacts from 22.0 s"**: the pulse layer is continuous
  rather than transient-synced; per-impact plucks would need slicing beyond
  verified ops — pulse level rises across S3 in practice via the SFX cues.
- **Stereo pan travel on the band sweep — implemented in P5** (review round):
  Remotion 4.0.551's `<Audio>` exposes no pan prop, so the front-ward travel is
  **baked into a derived asset**: `airy-sweep-pan.wav` = full-length CC0
  `airy-sweep` (verified TRIM decode) downmixed to mono, re-imaged by a
  deterministic equal-power curve (stdlib `pan-p5.py`, scratch workspace):
  −0.6 at audible onset, dead centre exactly at the crossing hit (0.298 s),
  +0.65 through the decay. The travel sits on the audible body (the source is
  silent before ~0.2 s). `validateAudioCues` asserts the cue uses the panned
  asset; measured channel-balance evidence in §8.
- SFX assets are 128 kbps preview-grade MP3s (bundle README); measured
  integrity PASS on all — acceptable for this experimental episode.

## 8. QC record

Source and layer measurements: §2/§3 tables. Final render
`out/p5-review.mp4` (43.1 MB, untracked) — **re-rendered after the review
round** (the panned `airy-sweep-pan.wav` replacing `airy-sweep.mp3`); every
number below is from this render, measured with media-analysis 0.3.1:

| Check | Result |
|---|---|
| Integrated loudness (full mix) | **−21.7 LUFS** — pre-master, headroom kept for the P7 export mastering (MIX-1, −14 target) |
| True peak | **−3.6 dBTP** — no clipping |
| Loudness range | 11.7 LU |
| Integrity (full decode) | **PASS** — zero decode errors |
| Duration / stream layout | container 75.008 s; video 75.000 s, audio 75.008 s |
| A/V timing | start offsets 0.0/0.0; duration mismatch −8 ms — within 100 ms tolerance |
| Silence scan (−45 dBFS, ≥0.2 s) | one segment only: leading 0.0–0.355 s (pre-roll). **No dropouts anywhere mid-film** — the 45.0 s cut, the beat 67.7–69.2 s and the closing fade all stay continuous |
| Beat window 67.7–69.2 s | −21.8 LUFS integrated, present and **−1.9 LU below** the S7 context (60.0–67.7 s: −19.9) — quiet, carried by bed + room tone, not silent |
| Sub hit #1 @ 5.900 s | pre 2-frame window TP −15.8 → boundary frame TP −11.9 |
| Sub hit #2 @ 45.000 s | pre −17.1 → boundary frame −11.5 (next frame −9.1) |
| Sub hit #3 @ 55.000 s | pre −10.9 → boundary frame −6.6 |
| S4 sweep pan travel — asset (primary) | `airy-sweep-pan.wav` channel balance L−R: **+0.5 dB (0.20–0.30 s) → −3.2 (0.40–0.60) → −5.5 (0.80–1.20) → −8.4 (2.0–2.4)** ≈ 9 dB left→right travel; centre crossing exactly at the 0.298 s hit (stdlib RMS per window) |
| S4 sweep pan travel — rendered mix | per-channel signal level (noise_floor, p95): rise window 29.30–29.60 s → L −24.1 / R −22.0 dBFS (R +2.0); fall window 30.20–31.00 s → L −24.8 / R −21.2 (R +3.6). The rightward bias **grows** through the decay, consistent with the baked travel; the sweep onset (29.1–29.3 s) sits under the bed and adds no measurable channel asymmetry |
| Structural (code, `validateAudioCues` on import) | all cues in bounds; no bed-layer collisions; no pulse in 2031–2076; pad spans the beat; hits exactly on 177/1350/1650 — enforced in every bundle (Studio, render, `compositions`) |

Notes on method: gated-integrated LUFS is meaningless for 1–2-frame transient
windows (`integrated_below_absolute_gate`), so attack placement is evidenced
by true peak per frame window; the rise occurs **inside** the boundary frame
with nothing comparable before it. TRIM-based window extraction was executed
via the verified audio-production path; segments were measured, not listened
to. The re-render's headline numbers (−21.7 / −3.6 / 11.7 / PASS / 75.008 s /
−8 ms A-V / single leading silence) and all hit/beat windows are **identical**
to the pre-review render — the pan bake moved the stereo image, not the
loudness (plan gate: Δ ≤ 0.5 LU; actual 0.0).

**Not performed:** listening validation of the mix (owner review), narration
ducking (no VO exists). Lint (`eslint` + `tsc`) and `remotion bundle` exit 0
on the branch.

## 9. Deliverable interpretation — "stem + full mix" (MUS-1)

MUS-1 asks for the score "delivered as stem + full mix". Under owner
decision (P5 review round) this is satisfied **structurally, not by exported
stem files**:

- Every sound class is an independent cue layer — `pad` and `pulse` are the
  music stems (own `<Audio>` sources, own volume automation, non-overlapping
  by validation), ambience/hum layers and SFX are separate again. Any stem can
  be muted, gained or replaced by removing/adjusting its cues in `src/audio.ts`
  without touching the others.
- The "full mix" is the rendered composition itself (`out/p5-review.mp4`; the
  P7 export will carry the mastered version).
- If an external DAW conform ever needs real audio stem files, they can be
  rendered per-layer at that time; exporting them now would predate the
  narration decision and is not part of this phase.

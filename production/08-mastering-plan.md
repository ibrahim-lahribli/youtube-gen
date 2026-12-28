# 08 — Mastering readiness, pipeline design and export specification (P7-A + P7-B)

Status: **P7-B executed — a final master and a full delivery render exist and are
measured; nothing here is a human listening approval.** Sections 1–17 are the
P7-A preparation record as written against the P5 baseline (its "preparation
only" framing and §1/§8 dependency rows are now superseded by §18). Section 18
records what was actually run in P7 Part 2: the mastering chain as executed, the
pinned render configuration, the delivery encode and the objective QC results.

Labels used throughout, because they are not interchangeable:

- **MEASURED** — produced by a tool run in this worktree, reproducible from the
  commands in §11 and the numbers transcribed in §12.
- **VERIFIED-CODE** — read out of the repository at the baseline commit.
- **RECOMMENDATION** — an engineering judgement derived from measurements; not a
  project requirement until the owner accepts it.
- **ASSUMPTION** — believed true, not proven here; each one carries the test that
  would prove it.

Nothing in `.review/p7/` is committed (`.review/` is gitignored by design,
`.gitignore:27`), so every number that matters is transcribed into this document.

---

## 1. Verified repository state

| Item | Value | How confirmed |
|---|---|---|
| Branch worked on | `feature/p7-readiness` | `git rev-parse --abbrev-ref HEAD` |
| Worktree path | `C:/projects/youtube-generator/solar-explainer/.qoder/worktrees/feature+p7-readiness` | `git worktree list` |
| Baseline / HEAD at time of writing | `eb41bdbc69ad463205e670ebb4c4282c4004dd6d` | `git rev-parse HEAD` |
| Baseline meaning | `Merge pull request #5 from ibrahim-lahribli/feature/p5-audio` — the authoritative P5 merge | `git log -1 --format=%B eb41bdb` |
| Ancestry | `eb41bdb` is an ancestor of `HEAD` | `git merge-base --is-ancestor` |
| Working tree before this document | clean; only gitignored `.review/` content | `git status --porcelain` (empty) |
| P6 worktree | `feature+p6-finishing`, **moving**: seen at `ff88666` early in this phase and at `f99b252` when this document was committed. Nothing was written to it — no reset, rebase, checkout or edit | `git worktree list`, `git log --oneline eb41bdb..feature/p6-finishing` |
| P6 scope check (at `f99b252`, 7 commits) | net changed files: `src/SolarExplainer.tsx`, `src/tokens.ts`, `src/components/fx/GrainOverlay.tsx`, `src/components/fx/Halation.tsx`, `src/components/mechanism/PhotonBeam.tsx` | `git diff --name-only eb41bdb f99b252` |
| P6 audio impact | **none** — P6 changes no audio file, no cue, no `src/audio.ts`, no `public/audio/**`, no `production/06-audio-design.md`, no `remotion.config.ts`, no `src/Root.tsx` | path-filtered diff returns empty |

**Re-check before P7 acts on anything here:** P6 is live, so read its head again
(`git rev-parse feature/p6-finishing`) instead of trusting the SHAs above.
| `main` vs `origin/main` | local `main` = `0d08f54` (P3 merge), `origin/main` = `eb41bdb` (P5 merge); `0d08f54` **is** an ancestor of `eb41bdb`, so local `main` is merely stale | `git rev-parse`, `merge-base --is-ancestor` |
| `production/07-finishing-notes.md` | does not exist on `feature/p6-finishing` yet | `git ls-tree -r feature/p6-finishing -- production/` |

**Consequence for sequencing (MEASURED):** because P6 is picture-only, audio
mastering and P6 finishing are independent work streams. They converge only at
the final combined render, which must run from a state that contains both.

## 2. Environment verified by execution

Captured in `.review/p7/logs/10-audio-production-doctor.json` and
`11-media-analysis-doctor.json`; both report `status: ok` with empty `problems`,
`warnings` and `unavailable_operations`.

| Tool | Version | Evidence |
|---|---|---|
| audio-production | 1.7.0 | doctor `skill.version` |
| media-analysis | 0.3.1 | doctor `skill.version` |
| ffmpeg-skill | 4.40.43 (contract 2.0) | audio-production doctor `checks.ffmpeg_skill` |
| FFmpeg / ffprobe | 9.1-full_build-www.gyan.dev | doctor `checks.ffmpeg`, `checks.ffprobe` |
| Python | 3.13.15 (CPython) | doctor `checks.python` |
| Node | v24.21.0 | `node --version` |
| Remotion | 4.0.551 | `npx remotion versions` |
| Render CLI flags confirmed present | `--codec --sample-rate --pixel-format --color-space --audio-codec --crf --metadata --concurrency` | `npx remotion render --help` |

**Capability-probe discrepancy (MEASURED).** `audio-production doctor` reports
`FADE_IN, FADE_OUT, GAIN, MATCH_REFERENCE, STEREO, VOICE_CLEANUP` as
`status: unknown` (their filters `afade`, `volume`, `equalizer`, `aformat`,
`highpass` are not detected by ffmpeg-skill's probe), while
`AUTOMIX CONCAT CUT DYNAMICS LOUDNESS_SET MIX NORMALIZE SILENCE_REMOVE STEMS TRIM`
are `supported`. The pilot then **ran GAIN successfully** — 12 chains, each
measured landing at the requested gain. So `unknown` means "not probed", not
"broken" (the GAIN runs are logged in §6 and in `pilot/logs/`).

## 3. Current audio state (VERIFIED-CODE + MEASURED)

The P5 mix is fully implemented and integrated; the film is watchable end to end
with a narration-free soundtrack.

- **Cue objects in `src/audio.ts`: 35** — parsed structurally and cross-checked
  with `grep -c 'id: "'` → 35. The P7 brief refers to a "34-cue system"; that
  number does not match this baseline (§13, finding F2).
- **Distinct audio assets referenced: 30.** All 30 present on disk, all 30 listed
  in the asset manifest, all 30 sha256-verified against `SELECTED.json` —
  **0 hash mismatches, 0 orphans, 0 missing** (`.review/p7/measurements/03-cue-audit.json`).
- **`validateAudioCues` rules re-derived independently** from the source (cues in
  bounds, no bed-layer collisions, no pulse inside the 2031–2076 beat, pad spans
  the beat, hits exactly on 177 / 1350 / 1650): **0 violations**.
- **Doc cross-check:** `production/06-audio-design.md` §4 carries 32 sheet rows
  that expand to the 35 cues; frame columns agree with code on 25 rows fully and
  10 start-only; **0 rows name a file that is not in the build** and 0 frame
  conflicts.
- **Asset formats (MEASURED, 30 files):** 19 at 44.1 kHz and 11 at 48 kHz;
  codecs `mp3`, `flac`, `pcm_s16le`; 23 stereo and 7 mono. The render resamples
  the 44.1 kHz family to 48 kHz at mux time.
- **No asset is hot:** the loudest measured true peak of any source file is
  **−1.4 dBTP** (`deep-bass-thump.mp3`), then −1.5 (`toggle-switch`), −1.7
  (pad bed, light-switch click, digital click). Nothing in the inventory needs
  pre-clip repair.
- **Cue windows that outrun their asset: 11.** Ten are ≤ 17 ms (sub-frame
  rounding, inaudible). One is real: **`hum-swell`** is cued for frames 810–1110
  (27.00–37.00 s, 10.000 s) but `hum-swell.flac` is 9.600 s long, so
  **36.60–37.00 s (frames 1098–1110) is silence inside the authored
  swell→DC-hum crossfade** (§13, finding F1).
- **18 assets are cued for less time than their length** (unused tail). Not a
  defect — Remotion only reads what the `<Sequence>` spans — but it means asset
  length gives no safety margin if a cue is later extended.

## 4. Re-measured P5 baseline (MEASURED — old figures re-confirmed, not assumed)

The previously reported pre-master numbers were re-measured from the actual
source rendered in this worktree, and they hold exactly.

Input for all pilot work: `.review/p7/premaster/p5-premaster.wav` — the
authoritative 75-second pre-master rendered **once**, audio-only, lossless
(`--codec=wav`), 14,400,106 bytes, 3,600,000 frames.

| Measurement | `p5-premaster.wav` | review MP4 | its extracted AAC |
|---|---|---|---|
| Integrated loudness | **−21.7 LUFS** | −21.7 LUFS | −21.7 LUFS |
| True peak (4× oversampled) | **−3.6 dBTP** | −3.6 dBTP | −3.6 dBTP |
| Loudness range (R128) | **11.7 LU** | 11.7 LU | 11.7 LU |
| Noise floor (p10 of 50 ms windows) | **−36.17 dBFS** | — | — |
| Duration / integrity | 75.000 s, `PASS` | 75.008 s, `PASS` | 74.992 s |
| Leading silence | 0.000–0.355 s | 0.000–0.355 s | — |

Format of the delivered review file: H.264 High 1920×1080 30 fps, video
75.000 s / 2250 packets, AAC-LC 48 kHz stereo `fltp` at ~317 kbps, container
75.008 s, 43,065,660 bytes.

Facts that follow from this table:

1. **The −14 LUFS target needs ≈ +7.7 dB of uniform lift**, and the mix has
   **3.6 dB of peak headroom** — the lift cannot be done with gain alone without
   ending at ≈ +4.1 dBTP. Loudness and true peak are therefore genuinely separate
   problems here, exactly as the brief states.
2. **At the pre-master's level, AAC encoding is transparent to loudness and true
   peak** (−21.7 / −3.6 survives the mux unchanged). That stops being true once
   the file is pushed up to −14 LUFS — see §6.
3. The mix is quiet and dynamic: **11.7 LU of loudness range** is the asset P7
   must not spend.

## 5. Dynamic structure measured at the authored landmarks (MEASURED)

Frame-exact RMS / peak dBFS over the same windows in every file
(`.review/p7/window-rms.py`, stdlib, 48 kHz / 16-bit, 1600 samples per frame):

| Window | frames | time | pre-master | recommended master (c10) | loudnorm path (e1) |
|---|---|---|---|---|---|
| S1 opening ambience | 0–210 | 0–7.0 s | −25.95 / −6.32 | −18.30 / −2.50 | −15.34 / −1.00 |
| Fullest music before hinge | 1320–1350 | 44.0–45.0 s | −26.45 / −14.59 | −18.35 / −6.49 | −17.81 / −5.90 |
| After the 45.0 s cut | 1350–1410 | 45.0–47.0 s | **−18.79 / −8.79** | −11.21 / −2.50 | −10.47 / −1.00 |
| Hum + pulse at fullest | 1050–1350 | 35.0–45.0 s | −26.64 / −12.86 | −18.54 / −4.76 | −18.04 / −4.37 |
| Protected beat | 2031–2076 | 67.7–69.2 s | −24.28 / −9.60 | −16.23 / −2.50 | −17.13 / −2.42 |
| Closing fade | 2232–2250 | 74.4–75.0 s | −39.65 / −26.13 | −31.55 / −18.03 | −32.50 / −18.98 |

Per-window lift relative to the pre-master, and what the two candidate
mechanisms cost the mix's story:

| Chain | lift across the six windows | spread | hinge contrast (44→45 s) | opening→closing span |
|---|---|---|---|---|
| pre-master | — | — | −7.66 dB | 13.71 dB |
| **GAIN → limiter, c10 (+8.1 / −2.5)** | +7.58 … +8.30 dB | **0.72 dB** | −7.14 dB (−0.52) | 13.25 dB (−0.46) |
| GAIN → limiter, c12 (+8.4 / −3.0) | +7.48 … +8.40 dB | 0.92 dB | −6.74 dB (−0.92) | 13.05 dB (−0.66) |
| loudnorm dynamic (e1) | +7.15 … +10.60 dB | **3.45 dB** | −7.34 dB | 17.16 dB (**+3.45**) |

Read plainly: the gain+limiter path lifts every landmark by essentially the same
amount, i.e. it behaves as the *uniform* correction the mix asks for. `loudnorm`
lifts the sparse 0–7 s opening by 10.6 dB but the closing fade by only 7.2 dB —
time-varying gain. That is the mechanism behind its side effects in §6.

**Open narrative question (MEASURED, for the owner, not a defect to fix here):**
the window after the 45.0 s hard cut measures **7.66 dB louder in RMS**
(−18.79) than the window before it (−26.45), while `production/06-audio-design.md`
describes 45.0 s as a music drop-out (pad 0.4→0.12, pulse stops, hum DC removed).
The loudness of the entering detuned hum + room-tone layer evidently outweighs
what left. Whether the moment *reads* as a drop-out is a listening judgement —
checklist item L2 in §10.

## 6. Chains tested on disposable copies, and what each cost

All pilots ran on `.review/p7/pilot/in/premaster-copy.wav` (a byte copy).
No original asset, no P5 audio and no pre-master was modified. Every output is
under `.review/p7/pilot/out/` with `overwrite: true` set deliberately, per the
audio-production contract. Requests are saved verbatim under
`.review/p7/pilot/requests/`, full plan+run documents under
`.review/p7/pilot/logs/`.

Acceptance gates applied: integrated **−14.0 LUFS ±0.5** and **delivered true
peak ≤ −1.0 dBTP**, measured separately for the PCM master and for an AAC encode
of it.

| # | chain (all on the 75 s pre-master) | PCM I / TP / LRA | AAC I / TP | verdict |
|---|---|---|---|---|
| e1 | `NORMALIZE` target −14.0, TP −1.0, tol 0.5 | −13.9 / −0.9 / **6.3** | — | **FAIL** peak; LRA −5.4 LU; floor −36.17→**−23.50** |
| c2 | GAIN +7.7 → limiter −1.0 (1.0/150) | −14.2 / −0.5 / 11.5 | — | **FAIL** peak |
| c3 | GAIN +6.0 → comp −26/2:1/30/250 + lim −1.5 | −21.9 / −6.4 / **6.1** | — | **FAIL** loudness |
| c4 | GAIN +6.5 → comp −22/2.5:1/20/200 + lim −1.0 | −20.6 / −5.4 / **6.1** | — | **FAIL** loudness |
| c5 | GAIN +7.9 → limiter −2.0 (1.0/150) | −14.2 / −1.5 / 11.2 | −14.3 / **−0.7** | PCM pass, **AAC FAIL** |
| c6 | GAIN +8.1 → limiter −2.5 (1.0/150) | −14.2 / −2.0 / 10.9 | −14.2 / −1.2 | **PASS** (0.2 dB margin) |
| c7 | GAIN +8.4 → limiter −3.0 (0.5/100) | −14.1 / −2.5 / 10.7 | — | PCM pass |
| c8 | GAIN +8.6 → limiter −2.0 (1.0/150) | −13.6 / −1.5 / 11.0 | −13.7 / **−0.4** | **FAIL** both |
| c9 | GAIN +8.6 → limiter −1.7 (1.0/150) | −13.6 / −1.2 / 11.1 | −13.6 / **−0.3** | **FAIL** both |
| c11 | GAIN +8.3 → limiter −2.2 (1.0/150) | −14.0 / −1.7 / 10.9 | −14.0 / **−0.8** | PCM pass, **AAC FAIL** |
| **c12** | **GAIN +8.4 → limiter −3.0 (1.0/150)** | **−14.2 / −2.5 / 10.6** | **−14.2 / −1.6** | **PASS (0.6 dB margin)** |

Provenance of the AAC column: `c5`'s encode was measured from
`c13-g79-lim20.m4a` and `c6`'s from `c10-g81-lim25.m4a`, because round 5 re-ran
those two chains with an added `.m4a` output — and their WAVs came back
**byte-identical to `c5`/`c6`** (§6.3), so the encodes belong to the same samples.

Noise floors of the passing chains: −28.07 (c6), −28.27 (c5), −27.77 (c12) dBFS —
i.e. **+3.4 to +4.4 dB** of floor lift for +8 dB of programme lift, which is what
a pure gain stage must do; c12's floor lands 8.4 dB below its own programme
loudness. Every pilot file decoded `PASS` at exactly **3,600,000 frames**.

### 6.1 Two calibration rules that decide the export specification (MEASURED)

1. **True peak sits 0.5 dB above the limiter's sample ceiling**, consistently over
   six chains: −1.0→−0.5, −1.7→−1.2, −2.0→−1.5, −2.2→−1.7, −2.5→−2.0, −3.0→−2.5.
   The ceiling is a sample-domain limit; R128 true peak is measured on a
   4×-oversampled signal, so inter-sample energy accounts for the offset.
2. **AAC encoding raises true peak by +0.8 to +1.1 dB** relative to its PCM
   source (measured over pairs: −2.0→−1.2, −1.7→−0.8, −1.5→−0.7, −1.2→−0.3,
   −1.5→−0.4, −2.5→−1.6). Loudness survives the hop (±0.1 LU).

Combined: **a master at −1.7 dBTP PCM delivers ≈ −0.8 dBTP and fails.** To meet
≤ −1.0 dBTP in the delivered file the ceiling must be ≤ −2.3 dBFS; a −3.0 dBFS
ceiling delivers −1.6 dBTP and leaves 0.6 dB of margin for the second, platform-side
encode. This is why ceiling — not gain — is the control used for peak compliance:
every chain in the table landed at −14.2 LUFS regardless of ceiling, so peak
control costs no loudness accuracy, only loudness *range* (≈ 0.25–0.3 LU per
0.5 dB of ceiling).

### 6.2 Latency and length (MEASURED)

Synthetic single-sample impulses (sample 4800) and 20 ms bursts (samples
9600–10560) at −4.7 dBFS were generated with stdlib `wave`
(`.review/p7/gen-click.py`) and passed through the limiter and compressor chains.

- **Onset shift: 0 samples (0.000 ms)** for both — no processing-induced delay.
- **Output length: 3,600,000 frames for every chain** — no padding, no trimming.

audio-production's README documents a ≈5 ms `alimiter` look-ahead under FFmpeg
6.1. This environment runs FFmpeg 9.1 and shows none. **ASSUMPTION to re-test:**
if the FFmpeg build changes, re-run the click test before trusting the
frame-alignment claims in §9.

### 6.3 Reproducibility (MEASURED)

The chain `GAIN +8.1 → limiter −2.5, attack 1.0 ms, release 150 ms` was run twice,
in separate batches, on separate invocations: `c6-g81-lim25.wav` and
`c10-g81-lim25.wav` are **byte-identical** (sha256
`5cb795901569edf8906080a2b9ab0fe9394ec244efaa40c47dcf6c98adcea13e`, 14,400,106
bytes). `+7.9 → −2.0` reproduced identically too (`c5` ≡ `c13`). A third pair,
`c7` vs `c12` (+8.4, ceiling −3.0), **differs** — and the difference is explained
by the requests themselves: c7 used attack 0.5 ms / release 100 ms, c12 used
1.0 ms / 150 ms. Their outcomes agree to 0.1 LU and 0.0 dBTP.

Two conclusions: the pipeline is deterministic for fixed parameters (a re-run can
be checked by hash), and attack/release are real sound-shaping controls, not
cosmetic ones — they must be pinned in the P7 request, not left to defaults.

## 7. Proposed mastering chain (RECOMMENDATION, evidence in §6)

Order matters and each stage is justified by a measurement, not by availability.

| Stage | Operation | Parameters | Why / why not |
|---|---|---|---|
| 0 | **Render the pre-master lossless** | Remotion `--codec=wav`, 48 kHz | Already the P5 shape; the only legitimate input to mastering |
| 1 | **`GAIN`** | **+8.1 dB** (recompute, see §7.1) | The mix is uniform-silent, not tonally wrong; a linear lift preserves all internal relationships (§5) |
| 2 | **`DYNAMICS` limiter only** | `ceiling_db −2.5`, `attack_ms 1.0`, `release_ms 150` | Reaches −14.2 LUFS at −2.0 dBTP while keeping **10.9 of the original 11.7 LU** (§6) |
| 3 | **Measure the delivered file** | §11 gate | The AAC hop (+0.8…+1.1 dB) must be confirmed on the actual container |
| 3b | **Fallback if step 3 fails** | lower the **ceiling** to −3.0, not the gain | Costs ~0.3 LU of range, buys 0.6 dB of peak margin, keeps −14.2 LUFS (§6.1) |

**Deliberately excluded, with the reason:**

- **`NORMALIZE` as the whole job — rejected on evidence.** It reached −13.9 LUFS
  but delivered **−0.9 dBTP (fails the ceiling)**, collapsed loudness range
  11.7 → 6.3 LU, raised the noise floor by **12.7 dB** and erased the distinction
  between the sparse opening and the fade. `loudnorm` silently falls back to a
  dynamic (time-varying) gain when a linear one cannot satisfy both targets; the
  §5 spread of 3.45 dB is that fallback made audible in numbers. This is the
  brief's warning about loudness normalisation and true-peak control not being
  interchangeable, demonstrated rather than asserted.
- **Broadband compression (`acompressor`) — rejected on evidence.** c3/c4 did not
  even reach the loudness target (−21.9, −20.6 LUFS) while destroying the range
  (6.1 LU). The mix's dynamics are authored per-cue; a bus compressor spends the
  story to buy 1 dB.
- **EQ — no evidence of need.** No asset clips (loudest −1.4 dBTP, §3), integrity
  passes end to end, and the tonal balance is a property of curated CC0 sources
  under an owner-approved design. Introducing `equalizer` here would be processing
  because it is available. If the owner hears a build-up, `MATCH_REFERENCE` against
  a named reference is the right tool — and it is one of the operations the
  doctor cannot yet probe (§2), so it must be smoke-tested before use.
- **Dither / resampling / stereo widening — no evidence of need.** Everything is
  already 48 kHz stereo at the mux; widening 7 deliberately mono assets would
  change the sound design.
- **Noise reduction / `VOICE_CLEANUP` — deferred to narration, not applied to the
  bed.** The bed is studio-produced CC0 material; its floor is a mix element.
  These operations belong to the narration stem in §7.2.

**Known cost of the recommendation, stated plainly:** the +8.1 dB lift raises the
16-bit pre-master's own quantisation floor from −36.17 to −28.07 dBFS. For a
YouTube explainer this is inaudible under the bed, but it is a real artefact of
mastering from a 16-bit render. **RECOMMENDATION:** for the final pass, render the
pre-master at 24-bit if Remotion's WAV path supports it — verify with
`npx remotion render --help` / a 1-second test render before relying on it
(**ASSUMPTION**, currently untested).

### 7.1 The gain value is not permanent

+8.1 dB is calibrated **to the instrumental pre-master at −21.7 LUFS**. P7's real
input is the *narration-conformed* mix, which will measure differently. The
procedure for the final pass is therefore:

1. Render the VO-conformed pre-master lossless.
2. Measure integrated LUFS, true peak and LRA (§11).
3. Set `GAIN = target −14.0 − measured I`, minus the amount the limiter will take
   back (measured here: +7.7 … +8.6 dB of lift all landed at −13.6 … −14.2 LUFS,
   i.e. the ceiling is the binding constraint, not the gain).
4. Re-measure; iterate the **ceiling** only if the delivered true peak fails.

### 7.2 Narration conform path (documented, not executed — no VO exists yet)

The owner decision recorded for this phase: pilot the instrumental now, document
the VO-conform re-master path. Nothing below was run.

- Keep the narration as a **separate stem**; do not bake it into the bed.
  audio-production's `MIX` / `MIX_AT` / `AUTOMIX` are all `supported` (§2).
- `AUTOMIX` requires `window_ms` and `max_gain_rate_db_per_s` explicitly; the
  nine `VO_WINDOWS` in `src/audio.ts` are the natural bed-ducking regions.
- The narration stem gets its own treatment *before* the bus: high-pass and light
  de-essing via `VOICE_CLEANUP` (unprobed operation — smoke-test it on a
  throwaway clip first), then `LOUDNESS_SET` to sit the voice at the level the
  owner approves, then the bus chain of §7.
- Sequence: **conform VO → measure → then run §7 stages 1–3.** Mastering before
  the VO conform would have to be redone.

## 8. Outstanding owner dependencies (blocking, not resolvable by an agent)

| # | Dependency | State | Blocks |
|---|---|---|---|
| D1 | **VO-1 final narration recording** | does not exist; no TTS or synthetic placeholder was created | the final mastering run, the A/V end-to-end QA, the final render |
| D2 | **Owner listening review of the P5 pre-master** | not performed; `production/06-audio-design.md` still reads "pending owner listening review" | acceptance of the bed, its cue map, and §7's chain |
| D3 | **P6 finishing acceptance** | in progress on `feature/p6-finishing` (`f99b252` at the time of writing, moving), picture-only | the final combined render only — **not** audio mastering |
| D4 | **Subjective sound approval** | explicitly not claimed anywhere in this document | any statement that the audio is approved |
| D5 | Distribution decision | **owner-confirmed during this phase: a single final YouTube MP4** | — (resolved) |

## 9. Final export specification (single YouTube MP4)

Technical requirements are the ones the project must satisfy; recommendations are
conventional practice and may be declined.

### 9.1 Picture

| Field | Requirement | Basis |
|---|---|---|
| Composition | `SolarExplainer`, 1920×1080, 30 fps, **2250 frames = 75.000 s**, unchanged | VERIFIED-CODE `src/Root.tsx`, `src/timeline.ts` |
| Codec | H.264 High, MP4 container (`h264`, `aac` LC) | MEASURED review file |
| Pixel format / range | **`--pixel-format=yuv420p`**, limited range | see finding below |
| Colour tags | `--color-space=bt709` primaries+transfer | see finding below |
| Rate control | CRF (Remotion default 18) — recommendation, not measured here | RECOMMENDATION |

**Defect carried by the current render path (MEASURED on the review MP4):** the
video stream is tagged **`yuvj420p`, color_range `pc` (full), color_space
`bt470bg`, `color_primaries: null`, `color_transfer: null`**. Full-range 4:2:0
JPEG tagging on a bt709-ish master with no transfer characteristics is the
combination that makes some players lift blacks and others crush them. P5's
review render inherited it from Remotion's JPEG-image sequence default
(`Config.setVideoImageFormat("jpeg")` in `remotion.config.ts`). The fix is two
render flags (`--pixel-format=yuv420p --color-space=bt709`), both confirmed to
exist (§2); **the resulting tags must be read back off the delivered file**
(§11, gate 6) — the flag values were verified to be accepted by the CLI, but the
tagging outcome was not verified by rendering in this phase. This is a
**finding to act on in P7, reported not silently patched** (no P6 file was
touched).

### 9.2 Audio (the actual mastering gate)

| Field | Requirement |
|---|---|
| Sample rate / layout | 48 kHz, stereo |
| Integrated loudness | **−14.0 LUFS ±0.5** (EBU R128, 4× oversampled true peak) |
| True peak, **delivered file** | **≤ −1.0 dBTP** — measured on the MP4, not on the PCM |
| Mastering ceiling used to get there | −2.5 dBFS sample ceiling → −2.0 dBTP PCM → ≈ −1.2 dBTP AAC (§6.1) |
| Loudness range | ≥ 10 LU expected (measured 10.6–11.5 on passing chains) — RECOMMENDATION derived from the mix's authored 11.7 LU |
| Noise floor | ≈ −28 dBFS (±1) — RECOMMENDATION, see §7 cost note |
| Duration match | audio stream within ±1 frame of video (§10) |
| Processing latency | 0 samples (§6.2) — no manual delay compensation |
| Metadata | title / description via `--metadata` (flag verified present; key names not yet exercised — **ASSUMPTION**, test on a short render first) |

### 9.3 Optional platform notes (recommendations only)

- YouTube normalises to −14 LUFS, so a compliant master is played at ~unity gain
  and is not turned down. It re-encodes AAC ~320 kbps → Opus at a lower bitrate;
  a peak that already sits at −1.2 dBTP can clip on that second hop, which is the
  argument for the −3.0 dBFS fallback rather than bare compliance.
- No loudness "target" above −14 LUFS is useful for YouTube; louder masters are
  simply turned down and lose nothing except range.
- Chapters, end-screen and thumbnail work are outside audio scope and outside this
  document.
- **Not assumed:** any platform other than YouTube. If a short-form or broadcast
  version is ever requested, it is a new export with its own loudness target and
  its own gate — the project documentation names YouTube only.

## 10. Owner listening checklist for the final master

Objective gates (§11) prove numbers; they do not prove the film sounds right. This
checklist is the subjective half, and the two columns must not be conflated.
Listen on the same system used for the P5 review, at a fixed monitor level, and
compare the pre-master and the master A/B at matched loudness *and* un-matched
(the first A/B that is level-matched is the one that reveals colour changes).

| # | Item | What to decide | Objective reference |
|---|---|---|---|
| L1 | 0–7 s opening ambience | Does the lift expose room tone / hiss that was invisible at −21.7 LUFS? | floor −36.17 → −28.07 dBFS |
| **L2** | **45.000 s hinge** | Does it *read* as a drop-out, given the window after it measures **7.66 dB louder** in RMS? | §5 table |
| L3 | 27.0–37.0 s hum swell | Is the **0.40 s gap at 36.60–37.00 s** audible across the crossfade into DC hum? | finding F1 |
| L4 | Transients at frames 177 / 1350 / 1650 | Do the hits still feel like hits, or softened by the limiter? | 0-sample onset shift, §6.2 |
| L5 | 67.7–69.2 s protected beat | Still the quietest intentional space in the film? | beat window −16.23 dBFS RMS after master |
| L6 | Narration intelligibility (when VO exists) | Every word clear with the bed present; no pumping under speech | `VO_WINDOWS`, §7.2 |
| L7 | 74.4–75.0 s fade | Picture reaches ink while audio still peaks at **−18.03 dBFS** — acceptable ending, or must the bed fade with it? | §5 closing row |
| L8 | Whole-film level | Comfortable at normal laptop volume without riding the volume key | −14.2 LUFS |
| L9 | Stereo image | The 7 mono assets still sit sensibly; nothing widened or smeared | §3 formats |
| L10 | Loop/loudness jump at the pad state changes | No steps between music states | `MUSIC_STATES` anchors |

**Explicitly not claimed by this document:** that any of L1–L10 passes. No
listening approval has been given or is implied by the measurements.

## 11. Reusable validation commands

Run from the p7 worktree root. `MA` is the media-analysis CLI
(`C:/Users/lahribli/.qoder/skills/media-analysis/.venv/Scripts/media-analysis.exe`
on this machine); all paths stay inside the workspace via `--allowed-input`.

```bash
MA="C:/Users/lahribli/.qoder/skills/media-analysis/.venv/Scripts/media-analysis.exe"
W="C:/projects/youtube-generator/solar-explainer/.qoder/worktrees/feature+p7-readiness"
# every run stays confined to this worktree; the cache makes re-measurement free
MFLAGS="--json --cache-dir $W/.review/p7/cache --workspace $W --allowed-input $W"

# 1. EBU R128: integrated, true peak, loudness range (the two gates + range)
"$MA" analyze "$W/out/solar-explainer-final.mp4" --kind loudness $MFLAGS

# 2. Full decode — every frame, no errors; 2250 video packets, audio 3,600,000 samples
"$MA" analyze "$W/out/solar-explainer-final.mp4" --kind integrity $MFLAGS

# 3. Container + stream metadata, including the colour tags (gate 6 below)
"$MA" analyze "$W/out/solar-explainer-final.mp4" --kind media_probe --kind timing $MFLAGS

# 4. Head/tail behaviour: leading silence, and whether the tail reaches the floor
"$MA" analyze "$W/out/solar-explainer-final.wav" --kind silence \
   --param threshold_db=-45 --param min_duration=0.25 $MFLAGS

# 5. Noise floor after the lift (compare to the -28 dBFS expectation of §9.2)
"$MA" analyze "$W/out/solar-explainer-final.wav" --kind noise_floor $MFLAGS

# 6. Pass/fail reading of gate 3's output — all four must hold:
#      video.pixel_format == "yuvj420p"  ->  FAIL, re-render with --pixel-format=yuv420p
#      video.color_space   == "bt709"    ->  FAIL if "bt470bg" or null
#      timing.av_start_offset.within_tolerance == true   (<= 45 ms)
#      abs(timing.av_mismatch.difference) <= 0.034 s     (one frame)

# 7. A/V cross-correlation is NOT needed: the pilot proved 0-sample shift (§6.2).
#    Re-run the click test only if the FFmpeg build changes:
python -I "$W/.review/p7/gen-click.py" "$W/.review/p7/pilot/in/click-impulse.wav"
python -I "$W/.review/p7/run-request.py" "$W/.review/p7/pilot/requests/c12-c13-encode-headroom.json"
python -I "$W/.review/p7/delay-measure.py" "$W/.review/p7/pilot/in/click-impulse.wav" "$W/.review/p7/pilot/out/c12-g84-lim30.wav"

# 8. Dynamic structure preserved — compare the landmark table against §5
python -I "$W/.review/p7/window-rms.py" "$W/.review/p7/pilot/in/premaster-copy.wav" "$W/out/solar-explainer-final.wav"

# 9. Reproducibility of the accepted chain (same params => identical bytes)
python -I -c "import hashlib;print(hashlib.sha256(open(r'$W/out/master.wav','rb').read()).hexdigest())"
```

Commands 7–9 are the scripts this phase wrote; they live in the gitignored
`.review/p7/`, so copy them out before that directory is deleted — only this
document is committed.

Everything above is **measurement**. Subjective acceptance is §10 and cannot be
substituted by any of it.

## 12. A/V synchronization policy and findings

| Question | Finding |
|---|---|
| Is audio delayed against picture? | **No.** `av_start_offset` = video 0.0 / audio 0.0 → offset **0.000 s**, tolerance 0.045 s, `within_tolerance: true` (MEASURED on the review MP4). |
| What is the reported "−8 ms"? | A **duration** difference, not an offset: `av_mismatch.difference = −0.008` (video 75.000 s, audio 75.008 s). Cause is AAC frame quantization — 3,600,000 PCM samples ÷ 1024 = 3515.625 → 3516 frames = 3,600,384 samples = 75.008 s, i.e. **384 samples (8 ms) of container padding**. |
| Is that a defect? | **No.** It is sub-frame, inside the tool's own 0.1 s tolerance, and the standalone `.aac` even reports 74.992 s for the same programme — the figure is wrapper arithmetic, not timeline drift. No cue is displaced. |
| Does mastering add delay? | **No.** Limiter and compressor chains shifted a synthetic impulse by **0 samples** and produced exactly 3,600,000 frames (§6.2). |
| Policy for P7 | **No manual delay, no `audio_start_time` compensation.** Require `av_start_offset.within_tolerance == true` and `|av_mismatch| ≤ 0.034 s` on the delivered file (§11 gate 6). Treat +8 ms of trailing audio as expected. |
| Picture timing integrity | 2250 video packets, first PTS 0.0, last PTS 74.967 — exactly the 2250-frame composition, no dropped or duplicated frames (MEASURED). |
| Head alignment (MEASURED, open question) | The first non-silent sample is at **0.355 s = 10.65 frames** — present identically in the WAV and the MP4, and **not frame-aligned**. Any VO conform must therefore be placed against the timeline in seconds/frames, not by trimming the head. If the film is meant to open on sound at frame 0, that is a cue change and belongs to a separate approved phase. |
| Tail alignment (MEASURED) | The 18-frame closing fade (2232–2250) leaves audio at −18.03 dBFS peak / −31.55 dBFS RMS in the recommended master (−26.13 / −39.65 in the pre-master) while the picture reaches ink. Reported as checklist item L7, not corrected. |
| Timeline changes made here | **None.** The composition remains 1920×1080 / 30 fps / 2250 frames / 75 s, and no cue timing was altered. |

## 13. Findings that require a change to an existing file — reported, not applied

Per the phase instructions, no existing file was modified to fix any of these.

| # | Finding | Evidence | Suggested owner decision |
|---|---|---|---|
| **F1** | `hum-swell` is cued for 10.000 s but the asset is 9.600 s → **400 ms (12 frames) of silence** inside the swell→DC crossfade at 36.60–37.00 s | `03-cue-audit.json`; `src/audio.ts:177`; `production/06-audio-design.md:103` | Either shorten the cue window to frames 810–1098, or crossfade `hum-dc` earlier, or accept the gap by ear (L3). Any of these is a cue change → new phase. |
| **F2** | The P7 brief describes a "34-cue system"; `src/audio.ts` at this baseline implements **35** cue objects (doc §4 lists 32 sheet rows that expand to 35) | `grep -c 'id: "' src/audio.ts` → 35; §3 | Correct the count in the next document revision so future phases audit against the right number. |
| **F3** | Final renders inherit **`yuvj420p` / full-range / `bt470bg`** tagging with null primaries/transfer | §9.1 probe of the review MP4 | Add `--pixel-format=yuv420p --color-space=bt709` to the P7 render command and verify by probe. If it should be permanent, put it in `remotion.config.ts` — an owner decision, not made here. |
| **F4** | 19 of 30 assets are 44.1 kHz and are resampled at every render into a 48 kHz graph | §3 formats | Optional asset pre-conform to 48 kHz. Cosmetic for quality, but it removes a variable from the final A/V QA. |
| **F5** | The music states after the 45.0 s cut measure **louder**, contradicting the documented "drop-out" | §5 | Owner judgement (L2). Either the mix or the prose is wrong; resolving it is a cue/design change. |
| **F6** | audio-production's own README documents ≈5 ms `alimiter` look-ahead (FFmpeg 6.1); measured **0 samples** on FFmpeg 9.1 | §6.2 | Nothing to change in this repo; re-test after any FFmpeg upgrade. |
| **F7** | Local `main` (`0d08f54`) is one merge behind `origin/main` (`eb41bdb`); it is a fast-forward, not a divergence | §1 | `git fetch && git merge --ff-only` in the primary checkout — **not performed here** because another agent is working in adjacent worktrees. |

## 14. Exact conditions required to begin final P7 mastering

All must be true; each is checkable.

1. **VO-1 final narration exists as a real audio file** (owner-supplied or an
   explicitly approved voice). Not satisfied by TTS or a placeholder — none was
   created. Confirm with `media-analysis analyze <vo>.wav --kind media_probe --json`.
2. **Owner listening review of the P5 pre-master is recorded** (§8 D2), including
   items L1, L2, L5, L7–L10 which are answerable today without VO.
3. **The VO-conformed pre-master has been rendered lossless and re-measured**
   (§7.1 step 2), so the gain value is computed from that file's own integrated
   loudness, not from the −21.7 LUFS figure in §4.
4. **`src/audio.ts` and `public/audio/**` are unchanged** relative to the commit
   whose measurements are in §4, or the pre-master is re-rendered and re-measured.
   Check: `git diff --stat <measured-base> HEAD -- src/audio.ts public/audio`.
5. **Both skill doctors are clean** (§2) and FFmpeg's version is still 9.1; if it
   changed, re-run §6.2's click test before trusting the 0-latency claim.
6. **The mastering request pins every parameter explicitly** — gain, ceiling,
   `attack_ms 1.0`, `release_ms 150`, target loudness and tolerance — because
   §6.3 shows attack/release change the bytes. No defaults, no guesses.
7. **Outputs go to a new path, never to an input** (`overwrite: true` set
   deliberately), and the accepted run is hash-recorded (§11 command 9).
8. **P6 does not gate items 1–7** (it changes no audio); if the owner wants one
   single pass, then P6's merge becomes the gate instead.

## 15. Exact conditions required to begin the final video render

1. The **master is accepted** — §11 gates pass on the delivered file **and** the
   owner has completed §10 without an open objection.
2. **P6 is accepted and merged**, and the render base commit is recorded in the
   PR/commit message, so the film ships from a state containing both P6's picture
   and P7's audio. (P6 was at `f99b252` and untouched by this phase; re-read its
   head before sequencing.)
3. `npm run lint` (ESLint + `tsc`) passes — the timeline and audio validators run
   at import time, so this is also the structural A/V check.
4. The render command carries the **colour-tag fix** (`--pixel-format=yuv420p
   --color-space=bt709`, §9.1) and the output is probed for `yuv420p`/`bt709`
   before anything is called final.
5. Audio arrives at the mux as the **mastered** file, not the −21.7 LUFS
   pre-master; confirm by measuring the finished MP4 (§11 command 1) — expected
   −14.2 LUFS / ≤ −1.0 dBTP / ≥ 10 LU.
6. Duration is verified as 2250 frames / 75.000 s of picture with the ±1 frame
   audio tolerance of §12, and the head/tail behaviour matches §12's rows.
7. Enough time and disk for the full render (the 2250-frame WAV pass completed in
   this worktree; a picture render is a different order of work — budget it
   explicitly instead of discovering it mid-run).
8. Nothing is pushed, published or merged without a separate explicit
   authorization from the owner.

## 16. Evidence index (gitignored pilot directory — numbers transcribed above)

| Path | Contents |
|---|---|
| `.review/p7/measurements/01-mix-batch.json` | pre-master, review MP4, review AAC: loudness, integrity, silence, timing |
| `.review/p7/measurements/02-assets.json` | all 30 assets probed + loudness-measured |
| `.review/p7/measurements/03-cue-audit.json` | cue parse, validator re-derivation, sha256 checks, doc cross-check |
| `.review/p7/measurements/04-pilot.json` … `09-encode-headroom.json` | every pilot chain and its AAC encode |
| `.review/p7/measurements/09-window-contrast.txt` | landmark RMS/peak table and per-window lift |
| `.review/p7/measurements/10-candidate-matrix.{csv,json}` | consolidated pass/fail matrix + determinism block |
| `.review/p7/pilot/requests/*.json` | every audio-production request, verbatim |
| `.review/p7/pilot/logs/*.json` | matching `plan` and `run` documents (node status, provenance) |
| `.review/p7/logs/1[01]-*-doctor.json` | both skill doctors |
| `.review/p7/{audit-cues,measure,window-rms,delay-measure,gen-click,run-request,compile-matrix}.py` | the scripts that produced every MEASURED number |

## 17. Exclusions compliance and readiness verdict

Checked against §8 of the P7-A brief: no final mastering performed (only
disposable pilots on a copy); no audio asset replaced; the cue implementation, cue
timings and the composition duration untouched (35 cues, 2250 frames, 75.000 s
unchanged); no narration invented or synthesized; no full-duration picture
render; no visual scene or P6 file modified (P6 advanced on its own to `f99b252`; this phase wrote nothing to it); no package
installed and no tool replaced; no branch merged, pushed or published; all test
artefacts confined to gitignored `.review/p7/` (`git check-ignore -v` →
`.gitignore:27`).

> **Readiness: READY FOR FINAL P7 AFTER DEPENDENCIES.**
>
> The pipeline is designed, every operation in it is measured, the export gate is
> quantified, and the two blocking items (D1 final narration, D2 owner listening
> review) are owner decisions that no further engineering work can discharge.
> Minor preparation items that do **not** block: F1's 400 ms cue overrun, F3's
> colour tagging at render time, F4's 44.1 kHz asset family, and the untested
> 24-bit pre-master option in §7.

---

## 18. P7-B execution record (final mastering, full render, delivery QC)

Executed 2026-12-28 on branch `feature/p7-final-master`, base `b763f8e`
(origin/main, P6 merged; PR #6 closed the D3 dependency). Reproducible
artefacts: `scripts/p7/master-request.json`, `scripts/p7/mux.sh`,
`scripts/p7/qc.sh`, and the P7-A validation scripts copied out of the
gitignored pilot directory. All media lives under gitignored `out/p7/`;
`public/audio/p5/` originals were never written.

### 18.1 Chain as executed (MEASURED)

| Artefact | Value |
|---|---|
| Pre-master | `out/p7/premaster.wav`, pcm_s16le 48 kHz stereo, exactly 75.000000 s, sha256 `067758764771b70850d6c2fc17b249099bebc78934b20518bb3d762370607cb5`; measured **-21.7 LUFS / -3.6 dBTP / LRA 11.7** — identical to §4, so the +8.1 dB gain stood unmodified (§7.1 recompute was a no-op) |
| Chain | audio-production 1.7.0: GAIN +8.1 dB -> DYNAMICS limiter ceiling -2.5 dBFS, attack 1.0 ms, release 150 ms (all pinned; `reuse_intermediates: false`) |
| Master | `out/p7/master.wav`, 48 kHz stereo, 75.000000 s, sha256 `5cb795901569edf8906080a2b9ab0fe9394ec244efaa40c47dcf6c98adcea13e`; measured **-14.2 LUFS / -2.0 dBTP / LRA 10.9**; integrity PASS; no silence segment >= 0.25 s at -45 dBFS (the +8.1 dB lift raised the floor from -36.17 to **-28.07 dBFS**, so the known 0.355 s leading span is no longer "silence" at that threshold — reported, not a change); landmark contrast preserved: hinge -7.66 -> **-7.14 dB**, matching §6 pilot c6 exactly |
| Reproducibility | a second independent run produced a byte-identical file (same sha256) |

### 18.2 Pinned render configuration (used for every frame of the master)

```
npx remotion render SolarExplainer <out> --codec=h264 --crf=18 \
  --pixel-format=yuv420p --color-space=bt709 --audio-codec=aac \
  --chromium-flags='{"host-resolver-rules":"MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"}'
```

Default concurrency throughout (P6 §12 gate 2; no `--concurrency=1` run was
mixed in). A 56-frame test encode of the dissolve window (1845-1900) and nine
offline stills (f90/700/1200/1500/1750/1860/1894/1895/2240) preceded the full
render and confirmed the F3 colour fix on real output: `yuv420p`, `tv` range,
`bt709` space/transfer/primaries — closing §15 condition 4.

### 18.3 Full render and delivery encode (MEASURED)

| Item | Value |
|---|---|
| Render wall time | 274 s (22:38:15Z -> 22:42:49Z), 2250/2250 frames |
| Render output | `out/p7/render-with-scratch-audio.mp4`, 311,541,717 B, video 32.9 Mbps |
| Delivery mux | `scripts/p7/mux.sh`: video stream **copied** (never re-encoded), master.wav -> AAC LC 192k, `+faststart`, title/comment metadata set |
| Final file | `out/p7/solar-explainer-master.mp4`, **310,365,548 B (~296 MiB)**, 33.1 Mbps overall, sha256 `9b9e59224e30067a04e686d67f4d479ba30618a07c94271e83d48467e05f3429` |
| Bitrate note | the whole-film rate is 33.1 Mbps — the P6 46-frame dissolve figure (57.6 Mbps) is **not** representative, as §12 of the finishing notes warned. Kept crf 18: size is well under the 500 MB review threshold and the brief prioritises quality over file size |

One render interruption occurred (killed at f1615 by the operator); the render
was restarted from frame 0 with the identical pinned command — no mode mixing.

### 18.4 Final QC gates on the delivered MP4 (MEASURED, `scripts/p7/qc.sh`)

| Gate | Target | Result | Verdict |
|---|---|---|---|
| Frame count | exactly 2250 | 2250 (`-count_frames`) | PASS |
| Duration | 75.000 s +/- 1 frame | container/video/audio all 75.000 | PASS |
| Resolution / fps / CFR | 1920x1080 30 fps | 1920x1080, 30.0 fps, no timing anomalies | PASS |
| Codecs | h264 + aac | h264 High + AAC LC 48 kHz stereo 192k | PASS |
| Pixel format / colour tags | yuv420p, bt709, limited | `yuv420p (tv, bt709, progressive)`, primaries/transfer bt709 | PASS |
| A/V alignment | starts 0.0, mismatch <= 0.034 s | both start 0.000 s, av_mismatch 0.000 s | PASS |
| Integrity | clean full decode | PASS, 0 error lines, 2250/2250 frames decoded | PASS |
| Integrated loudness | -14.0 +/- 0.5 LUFS | **-14.2 LUFS** | PASS |
| True peak | <= -1.0 dBTP | **-1.7 dBTP** (pilot predicted -1.2; more headroom than expected) | PASS |
| LRA | >= 10 LU | 10.9 LU | PASS |
| Clipping | none | astats peak -1.75 dBFS | PASS |
| Unexpected silence | none | no segment >= 0.25 s at -45 dBFS | PASS |
| Noise floor | ~-28 dBFS | -28.07 dBFS | PASS |

Visual inspection of the encoded file (agent inspection, not calibrated
display): frames extracted from the delivered MP4 at the opening, photon/lattice
scene, the 45.000 s hard cut (f1349 vs f1350 — cut intact, DC diagram legible,
room interior dark with visible grain), AC/DC diagram scene, house/inverter,
dissolve f1860-f1895 (including 1894/1895 — continuous, no blocking or banding
in the dark sky gradient, line art crisp), and the final fade at f2240 (windows
lit per the accepted S8 schedule, fade in progress). No compression artefacts
worth flagging at 33 Mbps.

### 18.5 Deviations, limitations and owner-only items

- **D1 waived by the P7-B brief**: no approved VO exists, so the master ships
  narration-free, as the brief directs. The §7.2 VO-conform path stays available.
- **D2 open**: no human listening review was performed; every audio verdict
  above is an objective measurement, not an approval. §10 L1-L10 remain for the
  owner.
- **D3 resolved**: P6 merged at `b763f8e`; this master contains P6 picture and
  P7 audio.
- f1894/1895 mode caveat stands (P6 §7.1): the master is default-concurrency;
  do not compare against `--concurrency=1` renders.
- F1 (hum-swell 400 ms cue overrun) and L7 (fade audio-vs-ink endpoint) remain
  reported-not-fixed; out of P7-B scope.
- The mastered WAV inherits the "The Field of Dreams" title tag from a CC0
  source asset through the ffmpeg chain; the final MP4 overrides title/comment.

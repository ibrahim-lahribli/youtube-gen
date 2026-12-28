# 07 — Cinematic visual finishing (P6)

Status: **corrected after review, draft PR open, not merged**. Phase scope: a
restrained finishing pass over the accepted picture — film grain, source-specific
halation, and audits of the existing vignette and camera behaviour. No scene was
redesigned, no audio was touched, no dependency was added, and no global colour
transform exists in this branch.

This document supersedes the first P6 round's grain write-up. The interim
implementation composited the grain with `mix-blend-mode: hard-light`; the
review rejected that model and the owner approved a genuine additive one
(Decision A, section 2.1). Every grain number below is measured on the
corrected tree. Halation, vignette and camera sections carry their original
measurements plus a re-verification against the corrected tree where it exists.

Every number was measured on this machine against `eb41bdb` (the P5 merge, the
branch base) using offline renders with
`--chromium-flags='{"host-resolver-rules":"MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"}'`.
Evidence trees live in `.review/p6/` (gitignored). Where a check could not be
completed it is written as UNKNOWN, not as a pass.

## 1. What the pass actually changed

Against the base the branch touches six files: `src/tokens.ts`,
`src/components/fx/GrainOverlay.tsx`, `src/components/fx/Halation.tsx`,
`src/components/mechanism/PhotonBeam.tsx`, `src/SolarExplainer.tsx` and this
document. The correction round rewrote `GrainOverlay.tsx` (hard-light overlay
track → additive SVG filter over the scene stack), replaced the `grain` token
block (`opacity`/`opacityRange`/`bankSize` → `amplitudeCodes`/`tile`/`seed`),
and moved the grain from a separate `Finish` track onto the scene `Track`
itself.

`Vignette.tsx`, `CameraRig.tsx`, `DuskBloom.tsx`, `HouseCutaway.tsx`,
`InverterBox.tsx`, `HouseExterior.tsx`, `RoomInterior.tsx`, `FlareSweep.tsx`,
`src/timeline.ts`, `src/audio/**`, `public/audio/**`, `package.json`,
`package-lock.json`, `src/Root.tsx` and `src/index.ts` are all byte-identical
to the base. Three of those files were edited mid-phase and reverted; §3
explains why.

## 2. Grain (corrected: additive)

### 2.1 Decision history: overlay → hard-light → additive

`production/04-asset-list.md:54` specifies TOK-5 as "3–4 % animated noise,
seed-per-frame, **overlay blend**". That original wording is preserved here as
history; it was superseded in two explicit steps.

1. The first P6 round rejected `overlay` because its response scales with the
   base: 76.9 % of a typical S1 frame sits near the ink floor where overlay
   collapses toward zero, while its strongest response lands on the protected
   headline. It shipped `hard-light` instead, whose reachable band
   `[B − a·B, B + a·(255 − B)]` bounds the change but still scales with `B`.
2. The review found that a base-scaled band is not the approved texture: the
   grain must have constant amplitude at every base level. **Owner Decision A**
   approved replacing it with a true addition, `Yout = clamp(Ybase + N)`, with
   `N` signed, zero-mean, luminance-only and independent of the base. No CSS
   blend mode can express this (`overlay`/`hard-light` scale with the base,
   `plus-lighter` cannot subtract and needs Chrome 111+), so the compositing
   moved into an SVG filter. Hard-light is rejected outright, not kept as a
   fallback.

### 2.2 The final model and working pixel space

`GrainOverlay.tsx` wraps the scene `Track` in an `AbsoluteFill` carrying
`filter: url(#p6-grain)`. The filter is

```
feImage(data-URL tile) -> feTile -> feComposite
  operator="arithmetic" k1=0 k2=1 k3=1 k4=-128/255
  out = clamp(src + tile - 128/255)
```

Working pixel space: 8-bit display-referred sRGB, full range, per channel.
`color-interpolation-filters="sRGB"` is load-bearing; the SVG default
(linearRGB) would bend the code steps non-uniformly. The 128 px tile holds
`v = 128 + n`, `n` uniform integer noise in `[-a, +a]`, written identically
into R, G and B, so `N` is luminance-only, zero-mean by construction, and the
amplitude `a` never depends on the base level. The filter region is pinned to
`1920x1080` (`filterUnits="userSpaceOnUse"`) so Blink rasterizes exactly the
frame, and `feImage` takes a data URL because Chrome does not resolve
same-document `href="#id"` references.

Rejected mechanism alternatives, recorded so nobody rebuilds them:
`plus-lighter` (no subtraction, Chrome 111+ floor), `feTurbulence` (output is
version-dependent, breaking preview/render parity), a post-render buffer pass
(breaks Studio preview), and WebGL (cannot read the DOM backdrop).

### 2.3 Amplitude calibration (final: 6 codes)

Calibrated against rendered pixels, not CSS opacity. Candidates `a ∈ {4, 6, 8}`
were rendered at frames 90, 1200 and 1750 and measured with
`.review/p6/additive/scripts/diff.py`:

| a | mean abs delta | clipping behaviour | verdict |
|---|---|---|---|
| 4 | ~2.1 | clip-free, restrained; visibly weaker than the approved hard-light texture | too quiet |
| 6 | 3.20–3.25 | zero clip events on dark frames; ink floor 7 → 1; peak reach equals the hard-light tree's measured 7-code peak, but now at constant amplitude | **final** |
| 8 | ~4.3 | crushes the designed ink floor (7 → 0) and produces 13 + 189 fully-saturated pixels at f90/f1200 plus cross-channel clips | rejected |

Frame 1750 shows ~2 000 asymmetric clip pixels at every amplitude because the
source already contains pure-255 pixels (the white pulse and LED); that is the
scene, not the grain. The amplitude ramps to zero across `CLOSING_FADE` by
regenerating the tile, never with CSS opacity (opacity was itself base-level
damping); at `a = 0` the tile is flat 128 and the whole filter is an exact
identity. Frame 2249 of the corrected tree is byte-identical to the baseline
frame 2249 (sha `cf7fc4b8…`), proving the ramp lands exactly on the clean ink
card.

### 2.4 Determinism and seed method

Noise comes from remotion's seeded `random()` (mulberry32 over Java
`hashCode`), keyed per pixel per absolute frame:
`p6-grain-f{frame}-px-{i}`. The tile is rebuilt synchronously in `useMemo`
(never an effect), so Studio preview, `remotion still` and `remotion render`
see the same generator state.

| Test | Result |
|---|---|
| `remotion still` f1200 x3 | byte-identical (sha `694ba6cc…`) |
| Tile encoding MIME (review finding P6-02) | an earlier revision asked `toDataURL("image/bmp")` and the cost note credited BMP. Corrected: Chromium's canvas encoder supports only png/jpeg/webp, and the HTML spec falls back to PNG for unsupported types, so the request silently returned PNG (probe: an 8x8 canvas gave byte-identical `image/bmp` and `image/png` data URLs). The code now requests `image/png` explicitly; the f1200 still re-rendered after the change is byte-identical (`694ba6cc7ac67ad4f70a0e0c69bbf3f3594f9083b006b873655fc85b39e60d21`), so no pixel claim above depends on it |
| `remotion still` vs `--sequence` at default concurrency, frames 1894/1895, both trees | byte-identical (§7.1 matrix) |
| Per-pixel equation `after == clamp(base + N)` | verified by `.review/p6/additive/scripts/verify_equation.py`, which re-implements hashCode + mulberry32 in Python: **0 mismatched pixels** at f90, f150, f300, f1200, f1750, f2100, f2150 |

### 2.5 Temporal validation

Windows measured as 12-frame base/after sequence pairs on static pixels
(`.review/p6/temporal/temporal.py`):

| Window | static px | lag-1 → lag-11 corr | consecutive-equal pairs |
|---|---|---|---|
| S3 photon rain 600–611 | 369 291 (17.8 %) | −0.084 → −0.007, all negative | 7.4–7.6 % |
| S6 cut settle 1485–1496 | 2 013 671 (97.1 %) | −0.084 → −0.007, all negative | 7.4–7.6 % |
| S8 final 2150–2161 | 1 016 504 (49.0 %) | −0.081 → −0.008, all negative | 7.5–8.0 % |

For independent uniform noise over `2a+1 = 13` levels the expected
consecutive-equal share is `1/13 = 7.69 %`; the measurements sit on it. No lag
correlates positively and there is no spike at any period: the old 8-tile bank
recycle shimmer is structurally gone because every frame regenerates a fresh
per-pixel field. The dissolve window (1867–1878) has zero static pixels by
construction — every pixel is mid-cross-fade — so temporal grain independence
there is argued from the adjacent windows plus the step-correlation evidence in
§7, not measured in isolation.

### 2.6 Before/after measurements (corrected tree, a = 6)

Full-frame diffs, baseline vs corrected (`cover/metrics.jsonl`):

| Frame | scene | mean abs | band | outside ±a | chroma-varying px | equation max err |
|---|---|---|---|---|---|---|
| 90 | S1 headline, ink field | 3.20 | ±6 | 0 | 0 | 0 |
| 150 | S1 | 3.25 | ±6 | 0 | 0 | 0 |
| 300 | S2 lattice | 3.20 | ±6 | 0 | 0 | 0 |
| 810 | S3→S4 transition | 3.23 | ±6 | 0 | 0 | 0 |
| 950 | S4 cell | 3.25 | ±6 | 0 | 12 (source at 255) | 0 |
| 1200 | S5/S6 | 3.25 | ±6 | 0 | 0 | 0 |
| 1250 | S5 | 3.22 | ±6 | 0 | 0 | 0 |
| 1500 | S6 highlights | 3.22 | ±7 | 2 747 | 75 639 | 1 |
| 1650 | S7 start | 3.21 | ±6 | 0 | 38 | 0 |
| 1750 | S7 waveform/LED | 3.22 | ±6 | 0 | 2 113 (clips, predicted) | 0 |
| 2100 / 2150 | S8 | 3.24 / 3.23 | ±6 | 0 | 0 | 0 |
| 2240 | closing fade | 1.71 | ±3 (ramp) | 0 | 0 | — |
| 2249 | last frame | 0 | identity | 0 | 0 | 0 |

Background independence: mean |delta| binned by base brightness is flat
(3.12–3.38 across all bins on every frame), which is exactly what additive
noise must do and what overlay/hard-light cannot. The noise histogram matches
the uniform expectation (159 508 px per code at 1920×1080) within sampling
noise.

Frame 1500 is the one honest exception: the equation holds to **±1 code**
(120 230 px shifted by exactly 1, all in gradient regions). This is not the
grain model failing — it is the filter forcing the camera-scaled S6 layer
through Blink's offscreen raster path, which rounds the underlying picture by
one code on 5.8 % of pixels. The same 1-code rasterization sensitivity is the
family of the §7.1 concurrency divergence. One code at 1/255 is below any
perceptual threshold; it is recorded because the brief demands measured, not
asserted, correctness.

### 2.7 Typography protection

No masking is applied, and the measurements show none is needed. On the S1
headline crop (f90, 1320×300 px region) and the lower-left label band
(x 80–1100, y 880–1010) at f150/f950/f1250/f1500/f1650: band ±6 holds
(f1500's known 1-code raster shift aside), chroma leak is 0, and the
correlation between local edge-gradient magnitude and the signed delta is
|r| ≤ 0.05 (headline 0.049, S5 label −0.005, S6 label −0.004). Zero-mean
independent noise neither sharpens nor softens glyph edges on average; 1:1
crop sheets (`cover/crops-1to1-run3.png`) confirm the diff column is uniform
across text and background alike. A broad mask would remove grain from the
picture for no measured gain, so none was added.

### 2.8 Spatial tile repetition (review finding P6-01)

`feTile` repeats the 128px noise field, so within one frame the grain is
exactly periodic. That is a measured characteristic, not an assumed-away one
(`.review/p6/spatial/spatial.py`, `spatial.json`, `tile-1to1.png`):

| Measure (f90 / f1200 / f2240) | value |
|---|---|
| Diff autocorrelation at lags (±128, 0), (0, ±128), (±256, ·), diagonal 128 | 1.0000 / 1.0000 / 1.0000 (exact, by construction) |
| Control lags 127/129 | ≤ 0.002 |
| Periodogram line at fx = 1920/128 = 15 (and harmonic 30) | 7× neighboring columns |
| Viewer-perspective: high-pass correlation at lag 128 inside the dark uniform region | 0.62 / 0.44 / 0.99 (dark share 69–89 %) |
| Native-resolution 1:1 inspection of adjacent tile cells, ink field and closing field | no visible block seams or lattice; repetition only becomes obvious in the 4×-amplified diff column, which is an analysis view, not a viewer view |

Verdict: the tiling is statistically perfect and visually latent. Single-pixel
unstructured noise at ±6 codes gives the eye nothing macro to lock onto, and
the field regenerates every frame, so nothing static survives temporal
integration. `grain.tile = 128` is kept; raising it is a one-token change if
the owner ever sees structure the measurements missed. The periodicity is
listed in known limitations (§10) so a forensic frame-shift test is not
mistaken for a defect.

### 2.9 Actual rendering cost

30-frame window (1200–1229), concurrency 6, same machine, re-measured once on
the final code (the P6-02 correction is output-neutral, see §2.4):

```
baseline        4.86 s   162 ms/frame   1 378 022 B/frame (PNG)
grain (final)   7.90 s   263 ms/frame   2 879 118 B/frame (PNG, 2.089x)
```

Two earlier runs of the same final code path (then mislabeled "PNG tile" and
"BMP tile") measured 8.56 s and 8.21 s; all three straddle 263–285 ms, so the
recorded 12 ms "BMP win" was run variance on one PNG path and is withdrawn.
Net cost stands at roughly **+100–120 ms/frame** (the interim hard-light cost
was +93 ms/frame; the additive filter is ~15–20 % slower and that is accepted:
correctness over the frame budget, and the whole film still renders in well
under an hour). Peak
chrome-headless-shell RSS during the grain window: 1 953 MB vs 1 781 MB
baseline (+172 MB, the offscreen 1080p RGBA buffer plus tile). PNG sequence
weight is unchanged in character: 2.089× vs the old 2.09×.

The encoding cost changed materially: the same 46 dissolve frames at crf 18
weigh 340 746 B before and 11 047 409 B after, **32.4×** (1.78 → 57.6 Mbps).
Zero-mean full-amplitude noise is real high-frequency detail and the encoder
pays for it; the biased, base-scaled hard-light texture was cheaper to encode.
P7 must set the master bitrate with this in mind (§12).

Remaining optimization levers, deliberately not taken: a per-integer PRNG
instead of per-pixel string seeds (the tile build is already < 2 ms), a
smaller tile (no measurable win; feTile cost is output-area bound), and
dropping to 8-bit-only compositing (not expressible in the filter API).

## 3. Halation (one site accepted, two rejected)

Brief §6.2 allows halation only where a genuine warm light source justifies it.
Three candidate sites were built and measured; one survived.

### 3.1 Accepted: the travelling photon head in S3

`src/components/mechanism/PhotonBeam.tsx:86-92` paints a `glow.head` halo under
the photon head, and only while the photon is in flight (`p < 1`). Core radius
6 px, `radiusScale` 4.5, peak stop opacity 0.1 — which is `glow.maxStopOpacity`,
so the guard cannot be quietly out-grown later.

The original locality proof (grain-only control tree, `logs/halo-guard-f*-v3.json`)
measured 2 024–2 112 changed px per in-flight frame, round 52–55 px bbox, peak
15–16 codes, zero pixels darker. Re-verified against the corrected additive tree
by isolating pixels beyond the ±6 grain band (`cover/halo-recheck-run3.json`):

| Frame | halo px beyond band | bbox | peak | darker than band |
|---|---|---|---|---|
| 514 (reflect in flight) | 753 | 53×51 | 21 | 0 |
| 560 (between beats) | 0 | — | 6 | 0 |
| 580 (transmit in flight) | 755 | 51×51 | 21 | 0 |
| 620 (between beats) | 0 | — | 6 | 0 |
| 634 (absorb in flight) | 803 | 52×51 | 21 | 0 |

Same round footprint, same on/off gating, still adds-only. The 1:1 crop sheet
shows the halo as the only non-uniform structure in the diff column.

### 3.2 Rejected: softening the S7 inverter LED

`2000d45` repainted the LED's existing hard-edged glow ellipse with a falloff.
Measured against the grain-only control, it **removed** 51 codes across 444 px
and added light nowhere. A repaint of a lit shape with a lower-alpha edge is a
subtraction dressed as an effect. Reverted; `InverterBox.tsx` is net-zero.

### 3.3 Rejected: radial fills on the S8 cutaway fridge and lamp

`ff88666` did the same thing to the appliance cores in `HouseCutaway.tsx`.
Measured: 29 codes removed across 21 589 px, again with no pixel brighter. This
one also sat directly on the protected light schedule, so the risk was not
merely aesthetic. Reverted; `HouseCutaway.tsx` is net-zero.

Both rejections are why `glow.edge` no longer exists as a token. The API kept
only the head curve, and the reason is recorded in `src/tokens.ts` and in the
`Halation.tsx` header so nobody rebuilds it from the diff.

### 3.4 Left alone deliberately

`DuskBloom.tsx` already projects the window halos. Nothing was added there and
nothing was stacked on it. The S8 light schedule (fridge 1926, lamp 1962, grid
1998, windows 2076) is driven by `timeline.ts`, which is byte-identical to the
base, and no halo site exists in S7/S8 after the reverts above.

Typography, decorative rules, wires, the S7 waveform, electron particles and grid
lines have no halation anywhere in the tree.

### 3.5 The gate, and its negative control

`Halation.tsx` exports `WARM_SOURCE_COLORS` (sun core, photon amber, sun body,
AC amber, window light — electron cyan and electron glow are deliberately
excluded) and `assertSourceAllowed(id, color)`, which throws on a non-warm
colour or on a halo peaking above `glow.maxStopOpacity`. It was tested, not
assumed: injecting the cyan electron colour at the S3 call site makes frame 580
fail the render with

```
Error  Halation "s3-photon-halo": #7FF3FF is not a warm light source.
       Halation is source-specific (TOK-6); fix the call site instead of widening the palette.
```

exit 1 (`logs/halo-guard-negative-control-580.log`), while the unmodified call
site renders the same frame successfully
(`logs/halo-guard-positive-control-580.log`). The first attempt at this control
used frame 620, which returned exit 0 — not a passing gate but a frame where no
hero photon is in flight, so `halationDefs` never executes. That distinction is
recorded because it is exactly how a guard like this looks alive while being
dead.

`halationDefs` and `headHalo` share one `id` per site and must stay in the same
component; two live `<defs>` gradients with the same id in one document is the
failure mode the invariant prevents.

## 4. Vignette audit: unchanged, by evidence

Brief §4.2 C found the existing `Vignette` composites ink at alpha 0.5 (a no-op
over the field), with S4 and S7 radial profiles flat at 0.0628. Both are
confirmed in the base here, and the file is untouched. No second vignette was
added and nothing was stacked.

The grain does move near-ink statistics, and the corrected model moves them
differently than the interim one. Additive noise is symmetric: measured black
floors go from 7–9 codes to 1–3 codes on dark frames (never below 0, by the
clamp), instead of the hard-light tree's one-directional lift. The ink floor
token value itself is untouched; what changed is that pixels now oscillate
around it in both directions, which is the direct consequence of the approved
constant-amplitude model. The radial profile numbers in
`logs/vignette-{baseline,after}.txt` were measured against the interim
hard-light tree and are kept as history, not as corrected-tree claims; the
structural facts (file byte-identical, no second vignette, no stacking) are
model-independent.

## 5. Camera-consistency audit: unchanged

No transform, easing, duration or camera call site was modified. `CameraRig.tsx`
is byte-identical to the base; its ±0.2 % breathing at a 54-frame period stays
on S1 and S8 only, and `motion.cameraDriftPerSecond = 0.06` is untouched.

The drift measurements in `logs/camera-drift-{single-shot,s6dolly}.txt` were
taken against the interim tree and are kept as history; the structural claim
(no camera code changed) is verified by file identity and by the §7.1 matrix,
where baseline and corrected trees agree frame-for-frame except for the grain
band. The dissolve-window instrument failure recorded there (cross-fade
defeats global-motion estimation) still stands and is written into
`camera-drift.py`.

No chromatic aberration, RGB split, artificial focus blur, sharpening, lens
distortion or added shake was introduced.

## 6. Grade-critic comparison (interim tree) and which flags to ignore

The critic runs in `logs/` (`crit-join-{natural,film}.md`,
`video-crit-diff-run2.md`) were measured against the interim hard-light tree
and describe that round; they are kept, not restated as corrected-tree
results. What carries over unchanged is the methodology and the false-positive
catalogue: brief §4.2 B stands, and this pass did not chase the p99 white-point
"too low" on near-ink frames, "flat contrast" on designer minimal compositions,
"colour cast" on an intentionally warm palette, or skin-tone flags on a film
with no people. The corrected-tree before/after evidence is section 2.6 plus
the contact sheets (`cover/contact-run3.png`, `cover/crops-1to1-run3.png`).

Two tooling defects found in this phase and fixed stay fixed: positional
report joins that manufactured phantom changes, and sample-name keys that
collapsed across files.

## 7. The dissolve (frames 1845–1890), reviewed as a transition

Re-rendered on the corrected tree (46 frames, both trees, offline) and
measured frame by frame (`dissolve-metrics-run3.json`):

- Mean-luma offset is **flat**: min −0.064, max +0.060, mean **+0.14 codes**
  across the window. The additive grain adds no bias to the cross-fade,
  against hard-light's +2.14-code lift.
- The ramp is preserved: `corr(base step, after step) = 0.99998`; the hard cut
  at 1889/1890 measures −41.010 → −40.958 codes.
- The extra temporal term (after step minus base step, mean) is 0.00012 in
  0–1 units, about a third of a code: the finished tree adds no motion of its
  own to the dissolve.

Review clips for the owner:
`.review/p6/dissolve/clips/baseline-run3.mp4` and
`after-run3.mp4` (46 frames, 30 fps, crf-18 h264; encode weight in §2.9).
Both run3 clips are now gated through media-analysis themselves
(`.review/p6/ma-{baseline,after}-run3.json`): `integrity` **PASS** (full
decode) and `timing` clean (container 1.533 s = 46/30 s, single video stream,
start 0.0, no gaps; the A/V checks report `not_performed` because the clips are
video-only by design).

### 7.1 Frames 1894/1895: resolved as a concurrency-mode divergence, not instability

The interim round left these frames UNKNOWN: two sequence renders of the same
commit differed. The corrected round ran the full matrix (`.review/p6/repro/`,
`MATRIX.md`): 3 stills + 2 parallel sequences + 2 serial sequences, per frame,
per tree, all offline.

- **Every configuration is byte-deterministic across repeats.** There is no
  run-to-run randomness at all.
- `remotion still` and `--sequence` at default concurrency agree exactly, in
  both trees. That is the canonical output.
- `--concurrency=1` produces a *different but stable* image: 9 of 11 frames in
  1890–1900 (all but 1890 and 1896). Baseline f1894 parallel-vs-serial:
  713 937 differing px (680 933 at exactly 1 code), 10 228 px beyond 8 codes,
  max 36, bbox x 651–1603 y 594–1039 — the exact signature recorded in the
  interim round. The old "instability" was a comparison across render
  configurations.
- Locality: the S6 window 1200–1210 is byte-identical between modes. The
  divergence is specific to the S8 camera-scaled window, the same Blink
  rasterization family as the f1500 1-code shift in §2.6.
- Flag probes: `disable-gpu-rasterization` + `disable-partial-raster`, and
  `disable-gpu`, move the serial hashes but never converge the modes. The
  lever is not exposed as a chromium flag.
- Grain innocence: corrected-parallel minus baseline-parallel at f1894 is
  mean −0.022, absmax 6, zero out-of-band, zero chroma-varying pixels; the
  corrected tree's parallel-vs-serial hot structure equals the baseline's
  (10 230 vs 10 228 px, same bbox). The additive filter neither introduced nor
  worsened it.

Verdict: pre-existing, deterministic, configuration-dependent Chrome
rasterization divergence in the S8 camera-scaled layer, present identically in
the P5 baseline. Root cause inside Chromium heuristics: UNKNOWN, kept as a P7
gate with this repro recipe. Production renders should pin one configuration
(default concurrency, which matches `remotion still`) and never mix modes in
one comparison.

### 7.2 Encoding cost

See §2.9: 12.0× → **32.4×** at crf 18 against the interim round. Grain is the
film's highest-frequency layer and the encoder pays for it honestly now.

### 7.3 Human playback review has not happened

The dissolve was inspected frame-by-frame and numerically, and the run3 clips
exist for the owner to watch, but nobody has viewed them at speed in this
session. Motion-side claims are measurements, not impressions. **Owner
playback review remains OUTSTANDING** (§12).

## 8. Technical validation (corrected tree)

| Command | Exit | Evidence |
|---|---|---|
| `npm run lint` (eslint + tsc) | 0 | after the P6-02 PNG-explicit correction |
| `npx remotion bundle` | 0 | after the P6-02 correction; timeline validation runs at module load |
| still x3, sequence x2 (parallel), sequence x2 (serial), both trees | 0 | §7.1 matrix |
| equation verification, 7 frames | 0 mismatch | `verify_equation.py` |
| f2249 baseline vs corrected | byte-identical | fade ramp lands on identity |
| 30-frame window renders, both trees | 0 | §2.9 timings |
| dissolve clips encoded | 0 | `clips/{baseline,after}-run3.mp4` |
| media-analysis `integrity` + `timing` on both run3 clips | 0 | §7; `ma-{baseline,after}-run3.json` |
| f1200 re-render after the P6-02 code edit | 0 | byte-identical to `694ba6cc7ac6…60d21` (§2.4) |
| spatial tile audit (P6-01) | n/a | `.review/p6/spatial/spatial.json`, `tile-1to1.png` (§2.8) |

The project has no test runner and no `test` script, so "the relevant tests"
are `npm run lint`, `npx remotion bundle`, and the timeline validation that
runs at module load when `src/timeline.ts` is imported by the bundle. The
repository also has no GitHub Actions workflows, so PR #6 shows zero remote
checks: every validation above is local-only and independently rerunnable from
the commands quoted here. Nothing stronger was available to run and nothing
stronger is claimed.

No full 75-second render was performed, per brief §7 and §13.

## 9. Deferred by decision

**Motion blur / directional shutter** on the S6 210 px dolly and the approved S7
12 % push-in is **not implemented**. It needs a per-element shutter model rather
than a filter, which is a design change and outside a finishing pass. Logged as
a backlog item for the owner; `logs/camera-drift-s6dolly.txt` is the baseline
measurement to reopen it from.

## 10. Known limitations

1. The S8 camera-scaled layer rasterizes 1 code differently between
   concurrency modes (§7.1) and, with the filter present, up to 1 code against
   the unfiltered baseline on S6 gradient regions (§2.6). Both are Blink
   raster-path effects, sub-perceptual, and pinned by rendering one fixed
   configuration.
2. Grain temporal independence is not measurable inside the dissolve window
   itself (no static pixels); it is established in adjacent windows.
3. The grain is exactly 128px-periodic within each frame (§2.8): a
   forensic shift-and-correlate test can detect the tile, though 1:1
   inspection of dark uniform fields shows no visible block structure.
4. Studio-preview parity is argued from code path (same headless shell,
   synchronous `useMemo` tile build) and the still/sequence agreement, not from
   a captured preview screenshot.
5. Critic/vignette/drift logs in `logs/` describe the interim tree and are
   labelled as such above.

## 11. Owner decisions required (playback and look)

- Play `dissolve/clips/after-run3.mp4` beside `baseline-run3.mp4` at speed:
  grain texture and dissolve feel are owner calls, not measurable here.
- Confirm amplitude 6 reads right on a calibrated display (the a=4/a=8
  stills are in `.review/p6/additive/stills/` for comparison).

## 12. Remaining P7 production gates

1. **Bitrate/master plan**: the finished picture encodes 32.4× heavier than
   baseline at crf 18; P7 must choose the master bitrate and platform ladder
   with the grain's entropy priced in, and re-run the media-analysis gate on
   the final clips.
2. **Pin the render configuration** for the 2 250-frame master (default
   concurrency; stills and parallel sequences agree byte-for-byte) and record
   it in the mastering plan. Never compare across concurrency modes.
3. **Owner playback sign-off** (§11) before the master render.
4. Loudness/mastering work stays in P7's documents; nothing here pre-empts it.

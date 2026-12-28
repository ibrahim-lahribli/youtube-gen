# 07 — Cinematic visual finishing (P6)

Status: **implemented, draft PR open, not merged**. Phase scope: a restrained
finishing pass over the accepted picture — film grain, source-specific halation,
and audits of the existing vignette and camera behaviour. No scene was
redesigned, no audio was touched, no dependency was added, and no global colour
transform exists in this branch.

Every number below was measured on this machine against `eb41bdb` (the P5
merge, the branch base) using offline renders with
`--chromium-flags='{"host-resolver-rules":"MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1"}'`.
Evidence trees live in `.review/p6/` (gitignored). Where a check could not be
completed it is written as UNKNOWN, not as a pass.

## 1. What the pass actually changed

Five files, +238/−4 against the base:

| File | Change |
|---|---|
| `src/tokens.ts` | `grain` and `glow` blocks given real shape (additive; `opacityRange` and `warmSourcesOnly` unchanged) |
| `src/components/fx/GrainOverlay.tsx` | new, 110 lines |
| `src/components/fx/Halation.tsx` | new, 76 lines |
| `src/components/mechanism/PhotonBeam.tsx` | head halo on the travelling photon |
| `src/SolarExplainer.tsx` | one `Finish` track holding the grain layer |

`Vignette.tsx`, `DuskBloom.tsx`, `HouseCutaway.tsx`, `InverterBox.tsx`,
`HouseExterior.tsx`, `RoomInterior.tsx`, `FlareSweep.tsx`, `src/timeline.ts`,
`src/audio/**`, `public/audio/**`, `package.json`, `package-lock.json`,
`src/Root.tsx` and `src/index.ts` are all byte-identical to the base. Three of
those files were edited mid-phase and reverted; §3 explains why.

## 2. Grain (accepted)

### 2.1 The token was verified before it was used

`tokens.grain.opacityRange` was already `[0.03, 0.04]` in the base. It is
unchanged. `grain.opacity` is set to the bottom of that range, 0.03, because the
brief says "fine" and "restrained" and because 0.03 is the value every headline
claim below is measured at.

### 2.2 Hard-light, not overlay, and why that is not cosmetic

`production/04-asset-list.md:54` specifies TOK-5 as "3–4 % animated noise,
seed-per-frame, **overlay blend**". The implementation uses `hard-light`.

Overlay scales its effect with the base level, so it cannot produce a uniform
texture on this film. 76.9 % of a typical S1 frame sits within a hair of the ink
floor (`logs/vignette-baseline.txt`), and there overlay's response collapses
toward zero; meanwhile its strongest response lands on the near-white headline,
which brief §4.2 E explicitly protects. Hard-light's reachable band is

```
[B − a·B,  B + a·(255 − B)]        a = grain.opacity = 0.03
```

which bounds the change at ±7.65 codes for *any* base level, and keeps the
variation roughly constant where the picture is dark. Measured on 1:1 crops,
peak |delta| is 7 codes on the ink field and 7 codes on the headline crop
(`contact-sheets/crop-grain-1to1.png`), inside that bound.

**This deviation needs an owner decision.** The correct fix is to amend TOK-5 in
`04-asset-list.md`, which is an accepted P0 document and therefore out of P6's
scope to edit. It is raised as a PR comment instead. If the owner prefers the
letter of TOK-5, the alternative is `mix-blend-mode: overlay` with a raised
`grain.opacity`, which will need re-measuring against the headline.

### 2.3 Implementation, determinism and cost

One `<canvas>` above every scene, painted in `useLayoutEffect` as a single
`createPattern(...).fillRect(...)`. An 8-tile bank of 128 px per-pixel white
noise is built once per module (module-scope memo, not per frame, not per
component), each tile seeded with `random(\`${grain.seed}-tile-${slot}-px-${i}\`)`
and written identically into R, G and B so the grain is luminance-only. Per
frame the bank index is `frame % grain.bankSize` and the pattern is translated by
two more seeded offsets, so the same tile never lands in the same place twice in
a row. No new dependency, no `Math.random()`, no unbounded filter, no
full-frame blur, no texture larger than 128 px.

Amplitude is not constant across the whole film: it ramps to zero across
`CLOSING_FADE` so frame 2249 stays the clean ink card it is today.

Determinism was tested three ways. `tokens.grain.opacity` is read from source by
the probe rather than hardcoded, so the reachable band cannot go stale.

| Test | Result |
|---|---|
| `remotion still` of the same absolute frame, repeated | byte-identical (18/18-frame set, `s6-1500` re-render IDENTICAL) |
| 12-frame windows, pixels that never move in the picture | no identical frame pair; lag-1..11 correlation −0.066 to −0.026 (`logs/temporal-probe.json`) |
| Lag 8 specifically (the bank recycle period) | −0.0469 (S3), −0.0473 (S6) — no 3.75 Hz shimmer |

The two windows measured: S3 photon rain 600–611 (4.85 % of the crop is static,
100 507 px used) and the S6 cut settle 1485–1496 (2.09 %, 43 262 px). On those
static pixels the grain sits at mean 1.47 / 1.49 codes absolute with a span of
9 / 8 codes, and `share_at_base` is 0.615 / 0.621 — the field is centred, not a
bias. Because no lag correlates positively and no pair repeats, the texture is
temporally independent, which is what "no distracting flicker" means in numbers.

Cost, 30-frame window (`perf-summary.txt`):

```
baseline  170–177 ms/frame   1 378 022 B/frame
finished  263–276 ms/frame   2 885 940 B/frame
```

+93 ms per frame and 2.09x PNG size. Over 2 250 frames that is roughly 3.5
additional minutes of render and about 3.2 GB more of PNG sequence. Reported for
P7 rather than optimised here: the remaining lever would be a smaller tile bank
or a coarser tile, both of which change the look.

## 3. Halation (one site accepted, two rejected)

Brief §6.2 allows halation only where a genuine warm light source justifies it.
Three candidate sites were built and measured; one survived.

### 3.1 Accepted: the travelling photon head in S3

`src/components/mechanism/PhotonBeam.tsx:86-92` paints a `glow.head` halo under
the photon head, and only while the photon is in flight (`p < 1`). Core radius
6 px, `radiusScale` 4.5, peak stop opacity 0.1 — which is `glow.maxStopOpacity`,
so the guard cannot be quietly out-grown later.

Locality is proved rather than tolerated. The control is the grain-only tree at
the same absolute frame, so any difference *is* the halo:

| Frame | Changed px | % of frame | bbox | peak delta | darker px |
|---|---|---|---|---|---|
| 514 (reflect in flight) | 2 034 | 0.0981 % | 54×53 | 15 | 0 |
| 560 (between beats) | 0 | 0.0000 % | — | — | — |
| 580 (transmit in flight) | 2 024 | 0.0976 % | 52×53 | 16 | 0 |
| 620 (between beats) | 0 | 0.0000 % | — | — | — |
| 634 (absorb in flight) | 2 112 | 0.1019 % | 53×55 | 15 | 0 |

(`logs/halo-guard-f*-v3.json`.) Zero pixels go darker: the halo only adds light.
The bounding box is a round ramp about the head, with no rectangular pattern
leak; confirmed by eye at native resolution in
`contact-sheets/crop-halo-1to1.png`. All 12 frames of this set were re-rendered
from `f99b252` and are byte-identical to the archived evidence, so the numbers
describe the committed tree.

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
nothing was stacked on it: frames 1962, 2010, 2030, 2070 and 2076 each show
**0 changed pixels** against the grain-only control. The S8 light schedule
(fridge 1926, lamp 1962, grid 1998, windows 2076) is therefore bit-exact, and no
grain or halo can make an unlit window read as illuminated early. The S7 LED
frames 1655 and 1750 likewise show 0 changed pixels.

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

What did move is the grain sitting on top of it
(`logs/vignette-{baseline,after}.txt`): the radial profile lifts by about +0.008
everywhere and near-ink coverage drops (S1 frame 0: 76.9 → 73.0 %; S6 frame
1500: 61.8 → 35.0 %). The ink floor itself is identical at 0.0863 on every
sampled frame, so no pixel went below it. That is the noise field moving pixels
out of a narrow band around ink, not a change in the vignette — which is the
expected side effect of item 1, not a new falloff.

## 5. Camera-consistency audit: unchanged

No transform, easing, duration or camera call site was modified. `CameraRig.tsx`
is byte-identical; its ±0.2 % breathing at a 54-frame period stays on S1 and S8
only, and `motion.cameraDriftPerSecond = 0.06` is untouched.

The pixel-side check is a global-motion estimate between consecutive frames in
matched windows, base versus finished
(`logs/camera-drift-{single-shot,s6dolly}.txt`):

| Window | base mean shift | after mean shift | after−base, mean / max | corr |
|---|---|---|---|---|
| S3 pan 600–611 | (−1.928, +0.044) | (−1.922, +0.049) | 0.012 / 0.026 px | 0.985 |
| S6 dolly 1400–1411 | (−1.592, +0.008) | (−1.610, +0.009) | 0.029 / 0.058 px | 0.99935 |
| S6 settle 1485–1496 | ~(0, 0) | |shift| 0.007 | 0.006 / 0.011 px | — |

The finished tree reproduces the baseline camera path to well under a tenth of a
pixel per frame, which is far below what a viewer can see and consistent with
grain perturbing the estimator rather than the picture moving.

One measurement was thrown out. Run on the dissolve window, the same estimator
reported a base step of 813 px against an after step of 128 px at frame 1890.
That is instrument misuse, not motion: during a cross-fade two unrelated pictures
are averaged, so the correlation peak belongs to neither. The limitation is
written into `camera-drift.py` so the number cannot be quoted as evidence later.

No chromatic aberration, RGB split, artificial focus blur, sharpening, lens
distortion or added shake was introduced.

## 6. Grade-critic comparison, and which flags to ignore

The tool's video path was read in source before first use, because its neutral
selection decides several results below (`critic.py:43-72`): a 1400 px
`INTER_AREA` proxy, `neutral = (C < 8) & (15 < L* < 95)`, falling back to the
least-coloured 20 % of mid pixels when that covers under 5 % of the frame, and a
"colour cast" flag when `hypot(a, b) > 4`.

Two comparison defects were found in this phase's own tooling and fixed before
any number was published. The still join zipped the two reports **positionally**
and the issue strings kept their numbers, which manufactured changes that do not
exist; both `crit-join.py` and `video-crit-diff.py` now key on the frame name or
timecode, refuse when the two sets differ, and strip digits before comparing
issue kinds. The video join then refused a second time for a real reason:
sample names carry the clip filename, so the key is the timecode alone.

### 6.1 Encode level (dissolve clips, 19 samples each)

`logs/video-crit-diff-run2.md`. Both clips score in the range 29–74. Maximum
clipped highlights drops 0.11 → 0.05 %; crushed blacks stay 0.00 % on both.
17 of 19 samples have identical issue-kind sets. The two that differ are
**improvements** of +18 at 1.0 s and 1.5 s, where the cast flag clears
(b 4.3 → 3.0 and 4.1 → 3.2), and the neighbouring samples at 0.9 s (4.1 → 4.0)
and 1.1 s (4.3 → 4.1) show the same drift without crossing the threshold. The
effect is small, continuous and moves toward neutral here.

### 6.2 Still level (the 18 baseline frames)

`logs/crit-join-{natural,film}.md`. Natural style: 15 of 18 frames have
identical issue-kind sets. Film style: 14 of 18 (it also gains an improvement at
`s1-90`, +4). Clip max 0.14 → 0.08 %, crush 0.00 → 0.00 % in both styles. Set
score sums move 1174 → 1120, and the entire change is three frames:

`s6-1492`, `s6-1500`, `s6-1504`, each −18, each from exactly one new
`high: colour cast in neutrals` issue.

That is the tool's own branch gate, not the picture
(`logs/cast-selection-s6-run3.txt`):

```
s6-1500 base   mids 11.57 %  branch fallback (C <= 3.4)  coverage 2.31 %  cast (-1.4, +0.3)
s6-1500 after  mids 16.09 %  branch true neutrals (C<8)  coverage 8.02 %  cast (-1.3, -4.0)
               94.29 % of proxy pixels are in both sets; on that intersection
               the cast is (-1.4, +0.3) -> (-1.3, +0.2)
```

Grain lifts dark pixels into the tool's mid-L\* band, which grows the neutral
population from under its 5 % fallback line to above it, so the reported cast
switches from a tiny hand-picked set to a much larger one that includes the
existing cool night background. On the population the two branches agree about,
the cast barely moves, and highlight and shadow tints are unchanged (−4.6 → −4.4
and −6.6 → −6.7). Per brief §4.2 B, the correct response is to leave the palette
alone and annotate the flag. Nothing was graded to make this report look better.

### 6.3 Retained known false positives

Brief §4.2 B stands, and this pass did not chase any of them: the p99 white
point "too low" on frames that are meant to be near-ink, "flat contrast" on
designer minimal compositions, "colour cast" on an intentionally warm palette,
and every skin-tone flag on a film with no people in it. No background was
lifted, no contrast was added globally, and no gold was cooled.

## 7. The dissolve (frames 1845–1890), reviewed as a transition

Rendered 1840–1895 in both trees (5 frames of handle either side), assembled to
crf-18 BT.709 h264, and measured frame by frame
(`logs/dissolve-continuity-run2.txt`, `logs/{seq,ma}-*-run2.json`):

- Mean-luma offset is **constant** across the window: min +0.00610, max +0.00957,
  mean +2.14 codes. Grain adds a fixed lift; it does not ride the cross-fade.
- The ramp itself is preserved: `corr(base step, after step) = 0.99999`, largest
  single-frame step +0.01288 → +0.01280, the hard cut at 1890 −0.17433 →
  −0.17167, slope sign changes 8 → 9.
- The extra temporal term, 0.01063, equals the grain field's own frame-to-frame
  change (0.01063), so the finished tree adds no motion of its own to the
  dissolve.

Container checks on both clips came back from media-analysis `integrity` as a
clean full decode (status PASS) and `timing` with no gap or A/V mismatch;
`logs/verify-clips-run2.json` holds the raw documents.

### 7.1 Frames 1894 and 1895 are UNKNOWN, not PASS

Two single-frame stills of 1894 are byte-identical to each other and to the
first `--sequence` render of the same commit. A *second* `--sequence` render of
that same commit differs: 10 228 pixels beyond 8 codes, largest 36, bbox
x 651–1603 y 594–1039, sitting on the S8 cutaway appliance strokes and the
grid-zone circle while the camera is still settling. The identical signature
appears in the baseline tree with no P6 code on either side, so it is a
pre-existing instability of the multi-frame render path, not the finish.

Consequence: 54 of the 56 frames carry the pixel comparison above; 1894 and 1895
carry none, in either direction. Full write-up in
`logs/reproducibility-1894.md`.

### 7.2 Encoding cost, and one thing not reviewed

The same 56 frames at crf 18 weigh 390 326 B before and 4 692 985 B after, 12.0x
(1.67 → 20.1 Mbps). Grain is high-frequency detail and the encoder pays for it.
A P7 bitrate decision should assume the finished film costs more than the
baseline did; this is not a reason to weaken the grain, and it is not something
P6 should resolve by itself.

**Human playback review has not happened.** The dissolve was inspected
frame-by-frame and numerically, and the clips exist for the owner to watch
(`.review/p6/dissolve/clips/`), but nobody has viewed them at speed in this
session. Motion-side claims are therefore measurements, not impressions.

## 8. Technical validation

| Command | Exit | Evidence |
|---|---|---|
| `npx tsc --noEmit` | 0 | `logs/tsc-final.log` (no output) |
| `npx eslint src` | 0 | `logs/eslint-final.log` (no output) |
| `npm run lint` | 0 | `logs/npm-lint-final.log` (`eslint src && tsc`) |
| `npx remotion bundle` | 0 | `logs/bundle-final.log`, `build/` written |
| deterministic still set, 18 frames | 0 | all rendered, `s6-1500` repeat byte-identical |
| halation set re-rendered from `f99b252` | 0 | 12/12 byte-identical to archive |
| media-analysis `integrity` on both dissolve clips | 0 | full decode, PASS, no error lines |
| 30-frame window render, both trees | 0 | `perf-summary.txt` |

The project has no test runner and no `test` script, so "the relevant tests" are
`npm run lint`, `npx remotion bundle`, and the timeline validation that runs at
module load when `src/timeline.ts` is imported by the bundle. Nothing stronger
was available to run and nothing stronger is claimed.

No full 75-second render was performed, per brief §7 and §13.

## 9. Deferred by decision

**Motion blur / directional shutter** on the S6 210 px dolly and the approved S7
12 % push-in is **not implemented**. It needs a per-element shutter model rather
than a filter, which is a design change and outside a finishing pass. Logged as
a backlog item for the owner; `logs/camera-drift-s6dolly.txt` is the baseline
measurement to reopen it from.

## 10. Open items for the reviewer

1. The TOK-5 blend deviation (§2.2). `production/04-asset-list.md` still says
   "overlay blend"; it is an accepted P0 document, so it was not edited here.
2. Whether +93 ms/frame and 2.09x PNG weight is acceptable at `grain.opacity`
   0.03, or whether P7 should re-derive the look at a lower cost.
3. The pre-existing sequence-render instability (§7.1) should get a decision
   before the 2 250-frame master: pin the render concurrency, or accept the
   variance and treat single-frame stills as the reference.
4. Playback review of `dissolve/clips/after-run2.mp4` (§7.2), which this phase
   can only hand over, not sign off.

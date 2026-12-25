# 03 — Storyboard

**Status: DRAFT — for review.** 8 scenes · 75.00 s exactly · 1920×1080 · 30 fps · **2250 frames**

---

## Master timeline

| Scene | Name | Start | End | Duration | Frames | Focal object |
|---|---|---|---|---|---|---|
| S1 | The Promise | 0.0 s | 7.0 s | 7.0 s | 0–210 | House + low sun |
| S2 | The Semiconductor | 7.0 s | 16.0 s | 9.0 s | 210–480 | Silicon lattice |
| S3 | Photons Arrive | 16.0 s | 27.0 s | 11.0 s | 480–810 | One absorbed photon |
| S4 | One Way Only | 27.0 s | 36.0 s | 9.0 s | 810–1080 | Junction + terminals |
| S5 | Direct Current | 36.0 s | 45.0 s | 9.0 s | 1080–1350 | Electron stream in wire |
| S6 | The Mismatch | 45.0 s | 55.0 s | 10.0 s | 1350–1650 | Inverter box |
| S7 | DC becomes AC | 55.0 s | 63.0 s | 8.0 s | 1650–1890 | Waveform morph |
| S8 | Lights On | 63.0 s | 75.0 s | 12.0 s | 1890–2250 | House at dusk |
| | **Total** | | | **75.0 s** | **2250** | |

**Transition budget.** All transitions are authored *inside* the scene that ends (a light sweep, a scale-through, a fade), so the eight sequence durations above sum directly to 2250 frames with no overlap arithmetic. If `TransitionSeries` is used at build time instead, every crossfade's overlap must be subtracted from the total — re-verify the 2250 frame sum before rendering.

---

## S1 — The Promise · 0.0–7.0 s (frames 0–210)

**What viewers see**
Golden-hour exterior, shot like live action but drawn. A modest gable roof with a dark panel array occupies the lower-right third; the sun sits low and off-frame left, throwing long volumetric rays across haze and dust motes. The panels read as a single black mirror — we see the *light arriving* before we see the hardware. Sky is deep blue-grey `#101B26` falling to ink at the top. Nothing moves except the slow push-in and drifting motes. At 5.9 s, the last ray flares briefly across the panel face and the panel's surface fills the frame.

**Camera / animation**
Locked-off wide, then a slow dolly-in at ~4 %/s from 0.0 s. From 5.4 s the push accelerates (ease-in) toward a single panel cell until the surface occupies the whole frame by 7.0 s. Subtle lens breathing, vignette tightening 6 %.

**On-screen text**
Nothing until 5.9 s. Then, lower-left inside safe area: `HOW DOES SUNLIGHT BECOME ELECTRICITY?` — Newsreader, 84 px minimum, `#F4F1EA` at 86 %, 10-frame fade in. Held to the cut. No logo, no channel ident.

**Narration**
> "Sunlight hits this roof. What leaves it is electricity. Nobody sees how." (VO 0.5–5.9)

**Sound**
Room-tone outdoors: wind through leaves, one distant bird, faint rooftop creak. A single sustained low string tone enters at 0.0 and swells imperceptibly. Sub-bass rise beginning 5.4 s; a soft glassy chime exactly on the light flare at 5.9 s. Music: sparse, no pulse yet.

**Transition into S2**
Scale-through match cut: the panel's dark surface continues to blow past the camera and resolves into the silicon lattice of S2 — same `#0A1118` values, same direction of travel, motion blur on the last 6 frames. No crossfade.

---

## S2 — The Semiconductor · 7.0–16.0 s (frames 210–480)

**What viewers see**
Extreme macro: an ordered crystalline lattice — silicon atoms as `#2E4257` nodes on `#46647F` bond lines, drawn flat with layered depth (three planes at different blur/contrast). The grid is quiet, cold, inert: nothing flows. Camera slides right along it like reading a page. Bottom-right inset at ~22 % frame width, appearing at 10.5 s: a four-step chain of tiny icons — sand grain → ingot block → thin wafer → blue cell — each stepping in on the narration.

**Camera / animation**
Lateral track right at a steady slow rate, with a gentle parallax offset between the three lattice planes (front 1.0×, mid 0.7×, back 0.45×). At 14.5 s a slight rack focus pulls the inset soft as the front lattice sharpens. Nodes have an almost invisible 0.5 % shimmer — the material is alive but dormant.

**On-screen text**
- 8.6 s: `SEMICONDUCTOR` — IBM Plex Sans, uppercase, 48 px, tracked +0.08 em, anchored lower-left.
- 12.4 s: supporting line under it, 44 px: `conducts only when energy is added` (paraphrase of DOE wording).
- Inset captions at 11.0 s: `sand → ingot → wafer → cell` (36 px — decorative scale only, permitted below the 44 px floor because it is not required information; confirm at review).

**Narration**
> "Each panel is a semiconductor — mostly silicon, refined from sand. It conducts only when light feeds it energy." (VO 7.3–15.6)

**Sound**
A soft granular texture — like a hand run along a stone edge — enters under the lattice. Delicate crystal chimes as nodes pass. The music gains a low heartbeat pulse from 10.0 s. The wafer step in the inset gets a dry paper "tick".

**Transition into S3**
The first photon streaks in from upper-left at 16.0 and its trail *is* the cut: the whole frame luminates for 3 frames as it enters, masking the change of staging.

---

## S3 — Photons Arrive · 16.0–27.0 s (frames 480–810)

**What viewers see**
Same lattice, now raining light. Warm `#FFD27A` photon streaks enter from upper-left on an irregular rhythm. Three outcomes are choreographed exactly on the words:
1. **Reflect** (~17.4 s): a photon skids off the surface at a mirror angle with a white spark — nothing else changes.
2. **Transmit** (~19.6 s): a photon punches straight through, dimmer on exit, and vanishes out the bottom.
3. **Absorb** (~21.4 s): a photon hits a node, flares, and is *gone* — the node blooms.

Then the payoff: at 22.4 s an electron (`#4FD1E3` point with an 18-frame cyan trail) breaks free from that atom and drifts upward. From 23.9–27.0 s the absorption cascades — a handful, then dozens of electrons shaking loose through the lattice, a slow bloom spreading across the frame. No text. This is the film's visual signature moment and it gets the longest wordless tail.

**Camera / animation**
Very slow 2-D "tilt" (asymmetric vertical scale plus parallax shift) to give the sense of orbiting into the material, and a 6 % zoom-in that continues throughout, so the scene never feels static. Electrons are released with a small overshoot then settle — inertia, not a pop. Photon arrival intervals are deliberately uneven (0.35–1.1 s apart).

**On-screen text**
Only one: `PHOTONS` at 17.0 s, 44 px, riding just behind the first beam and fading by 19.0 s. Deliberately no "absorbed / reflected / transmitted" labels — the narration and animation carry it, and per the brief text never repeats the VO.

**Sound**
Signature effects per photon: metallic tick on reflection, thin airy whoosh on transmission, warm low thump + glass chime on absorption. Each electron release gets a short rising shimmer — pitched slightly higher than the last, so the cascade reads as an ascending gesture. Music plucks sync to impacts from 22.0 s.

**Transition into S4**
Match-cut on motion: the camera grabs the single first freed electron and follows its trail downward; at 27.0 the trail passes through the junction line and the frame has widened into the whole cell cross-section.

---

## S4 — One Way Only · 27.0–36.0 s (frames 810–1080)

**What viewers see**
Pull back to the full cell cross-section: a slim sandwich. Top treated layer tinted cool `#2A6F7B`, bottom layer warm `#7A4B2A`, separated by a bright thin **junction** line. Electrons arrive from below and are visibly sorted — they pass upward through the junction but are refused at the boundary going back (a two-frame "bounce and accept" valve gesture at the junction makes the diode legible without a word). Charge accumulates at the front face: a `+` and `−` pair fade in on either side of the sandwich. At 33.0 s a translucent ghost of a single AA battery slides in beside the cell, its own `+`/`−` terminals aligning with the cell's — the comparison is made spatially, not verbally.

**Camera / animation**
Slow pull-back from macro to a diagram-wide view (≈ 35 % scale reduction across the scene), then hold. The two layers separate on the Z-plane by ~40 px at 28.0 s to state the structure. Charge density is expressed as electron dots thinning at the back and crowding at the front — a visible gradient, not a counter. The battery ghost fades in over 12 frames.

**On-screen text**
- 28.8 s: `one direction only` — 44 px, beside the junction.
- 32.6 s: `VOLTAGE` — 48 px, centred between the two terminals, with a thin bracket connecting them.
No other labels; the `+`/`−` glyphs are graphics, not text.

**Sound**
A low electrical hum begins here and rises in pitch as charge accumulates — the audience hears pressure building. A soft valve "click" on each one-way pass. A muted click when the terminals appear (32.6 s) and a felt sub-thump when the battery ghost resolves. Strings enter the bed: first real harmonic motion in the film.

**Transition into S5**
The metal contact grid on the cell's front surface ignites from left to right beginning at 34.8 s, and the camera whips along a contact finger into the wire — a 10-frame directional blur across the boundary that carries us into S5.

---

## S5 — Direct Current · 36.0–45.0 s (frames 1080–1350)

**What viewers see**
The front-surface grid lines (DOE's "grid-like lines") glowing cool cyan, feeding a single conductor that leaves frame-right. Electrons move through it in an unmistakably **steady, one-directional** march — evenly spaced, identical speed, like traffic on a straight road. Bottom-left micro-diagram fades in at 38.5 s: a flat horizontal line with an arrowhead, the DC waveform, drawn on with a 20-frame stroke. In the last 2 seconds, a slight crane-up reveals the wire running off the roof and down to a grey box on the outside wall of the house — a planted seed for S6/S7 that is not yet explained.

**Camera / animation**
Truck right, locked to the electron spacing so the electrons appear *stationary* relative to frame while the lattice scrolls past beneath — the strongest available read for "a steady flow". At 42.5 s the move transitions into a slow rise-back (crane up + zoom out ~18 %). Micro-diagram line-weight is thin (4 px) and sits at 60 % contrast so it never competes.

**On-screen text**
- 38.8 s: `DIRECT CURRENT` — 48 px; at 40.6 s ` (DC)` appends to it.
- 41.2 s supporting caption under the flat-line diagram, 44 px: `one direction, steady`.

**Sound**
A steady hum with no modulation — the "voice" of DC — layered over a water-like flow. The music's pulse is now explicit and metronomic, reinforcing "steady". A soft electrical fizz as the contacts pick up current at 36.0.

**Transition into S6**
**Hard cut on the word "But" at 45.0**, with the music dropping out on the same frame. Nothing softer is allowed here; the cut is the narrative event of the film.

---

## S6 — The Mismatch · 45.0–55.0 s (frames 1350–1650)

**What viewers see**
Interior. Warm, lived-in, still frame-perfect: a kitchen wall with a socket, a fridge humming, a lamp, a router's blink. The camera moves *through* the room. At 46.5 s the flat cyan DC arrow from S5 glides in along the wall wiring and stops in front of the socket — and simply does not fit: a straight plug silhouette against a socket drawn for a reversing flow. Held for a full 1.2 s, dry and slightly funny, with no text explaining the joke. Then, at 51.0 s, focus racks out the window to the grey box on the wall exterior — the inverter, unlabelled, still a mystery. It's the only cool, industrial object in a warm scene.

**Camera / animation**
Slow lateral dolly through the room at 3 %/s, then a rack focus (30-frame transition) from the socket to the box at 50.6–51.6 s. The misfit plug animates with a small "nudge, nudge, give up" three-beat — under 20 frames, played deadpan. Ambient micro-motion only: fridge glow pulse, router blink, dust in a light shaft.

**On-screen text**
- 46.9 s: `your home isn't wired for DC` — 44 px, lower-left.
- 51.4 s: `INVERTER` — 48 px, small, anchored to the box with a 2 px leader line. Nothing else. No explanation of what it does.

**Sound**
Domestic room tone (fridge hum, a distant street) replaces the electrical texture entirely — deliberate airlessness after S5. A dull plastic "clunk" on the misfit. Music reduced to a single held note. The scene ends in near-silence, with one deep inhale of a riser starting at 54.4 s.

**Transition into S7**
Cut on the inverter switching on: the box's LED lights at 55.0 and a white pulse washes the frame from the box outward in 6 frames. The music drop lands on the same frame.

---

## S7 — DC becomes AC · 55.0–63.0 s (frames 1650–1890)

**What viewers see**
The hero graphic of the film, dead-centred and symmetric. Left half: the flat DC line in cyan. Right half: an empty axis. From the middle, the **inverter** sits between them as a simple geometric object — the flat line enters it and a sine wave is drawn out, crest by crest, in warm `#FFC96B`. The wave builds from nothing to ~3.5 cycles by 60.5 s. Underneath, a companion strip shows electrons in a wire *shuffling back and forth in place* — the same dots, now oscillating, which is the honest visual answer to "alternating". The colour shift from cyan to amber marks the film's turn: electricity has become domestic.

**Camera / animation**
Static and symmetrical on purpose — the only locked-off scene in the film, so the transformation is the sole motion. The sine is stroked with an ease that makes the wave breathe (fastest at the zero crossing, slowing at each crest — physically correct for a sinusoid). From 60.5 s a slow 12 % push-in on a crest. The electron shuffle strip runs at the same period as the wave so the two read as one idea.

**On-screen text**
- 56.0 s: `DC` on the flat line, 48 px.
- 58.4 s: `AC` on the sine, 48 px.
- 60.6 s supporting line under the sine, 44 px: `alternating current`.
Deliberately **no frequency, no Hz, no cycles-per-second figure** — see [05-research-sources.md](file:///C:/projects/youtube-generator/solar-explainer/production/05-research-sources.md) §4.

**Sound**
A rising "charge-up" tone that resolves into a clean mains-like hum whose amplitude visibly pulsates back and forth — the sound *is* the waveform. The percussion drops on 55.0 and the bed hits its fullest here. A warm bloom on the first crest.

**Transition into S8**
The amber wave flows out of the frame's right edge and becomes the light spilling out of the house's windows in S8 — a 15-frame dissolve (45 frames, 1.5 s) travelling with the light. This is the only true dissolve in the film; it should feel like relief after the hard cut at 45 s.

---

## S8 — Lights On · 63.0–75.0 s (frames 1890–2250)

**What viewers see**
Two-stage payoff.

*Stage 1 (63.0–69.2)* — interior/exterior hybrid: a thin schematic of the home's circuits overlays the house cutaway and lights up zone by zone as the narration lists them — fridge, then the lamp, then a line running out past the property to a distant utility pole and grid. Each zone warms from `#101B26` to window-light `#FFD9A0`.

*Stage 2 (69.2–75.0)* — pull back to the opening composition, mirrored: same house, same camera position as S1, but now at dusk with the panels dark and the **windows glowing**. The light we started with has become the light in the house. Hold, then the closing line sits over the almost-still frame. Fade to black beginning 74.4 s.

**Camera / animation**
Slow crane-back and rise from the cutaway to the wide dusk exterior over 63.0–69.0 s, decelerating into a near-stillness for the final line (≤ 1 %/s drift). Circuit zones illuminate with a 12-frame fade each, 10 frames apart. No new elements after 69.2 s — the last line plays on an essentially locked frame, which is what makes it land.

**On-screen text**
- 64.2 / 65.4 / 66.6 s: three 40 px zone tags appear and dissolve as each area lights: `fridge`, `lights`, `grid`. Small, transient, decorative-scale.
- **No text over the closing line** (69.2–74.4) except, from 74.4 s, the optional end card — see brief decision D5.
- If the end card is approved, it occupies 74.4–75.0 and the last frame must be a clean hold for YouTube's end-screen region.

**Narration**
> "From there, it runs your fridge, your lights, the grid." (VO 63.2–67.7)
> *(1.5 s beat — nothing)*
> "No engine, no moving parts — just light, and somewhere electrons can go." (VO 69.2–74.4)

**Sound**
House ambience returns: fridge compressor, a lamp's mechanical switch click on the word "lights", a dog somewhere, wind again from S1 — a deliberate callback. The music resolves to a warm sustained major chord at 69.2 and decays slowly under the last line, so the final word arrives with the mix nearly empty. A low resolving sub-tone ends with the fade.

**Transition out**
Fade to `#0A1118` over the last 18 frames (74.4–75.0). No hard-out, no music sting, no card wipe.

---

## Continuity notes for the build

- **Same house, three states:** dawn wide (S1), interior (S6, S8), macro (S2–S5). The S1 and S8 exteriors must be the identical camera position flipped from golden hour to dusk — that rhyme is the ending.
- **One electron design everywhere:** the `#4FD1E3` dot with trail appears in S3, S4, S5 and S7 and must be the same component with the same radius at every scale.
- **Colour argument:** warm (light) → cool (electrons/DC) → warm (AC/home). S7's cyan→amber shift is the pivot; do not introduce amber before it or cyan after S8's start.
- **Label anchoring:** all lower-third labels share one anchor point (x ≥ 80 px from the left edge, baseline ≥ 100 px from the bottom) for the whole film.
- **Frame-rate check:** every scene's `durationInFrames` must be integer-valued; boundaries 210 / 480 / 810 / 1080 / 1350 / 1650 / 1890 / 2250 sum to exactly 2250.

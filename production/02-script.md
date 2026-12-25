# 02 — Narration Script

**Status: DRAFT — for review.** Not approved, not recorded, not implemented.

Title: *How Does Sunlight Become Electricity?* · Runtime 75.00 s · **128 spoken words**

---

## 1. Clean read-through

> Sunlight hits this roof. What leaves it is electricity. Nobody sees how.
>
> Each panel is a semiconductor — mostly silicon, refined from sand. It conducts only when light feeds it energy.
>
> Light arrives as photons. Some bounce off, some pass through. Only the absorbed ones free electrons.
>
> Inside, the cell pushes electrons one way. They gather out front — voltage, like a battery.
>
> Wire it into a circuit and electrons stream out, one direction. That's direct current — DC.
>
> But your home doesn't run on DC. Neither does the grid. They want current that reverses.
>
> So the inverter turns it into AC — the current your walls are wired for.
>
> From there, it runs your fridge, your lights, the grid.
>
> *(pause)*
>
> No engine, no moving parts — just light, and somewhere electrons can go.

---

## 2. Script with delivery marks

Notation: `/` short pause · `//` long pause · **bold** = stressed word · `~` slight lift

**S1 — HOOK**

> Sunlight hits this **roof**. / What leaves it is **electricity**. // Nobody sees **how**.

**S2 — THE SEMICONDUCTOR**

> Each panel is a **semiconductor** / — mostly silicon, refined from **sand**. / It conducts **only** when light feeds it **energy**.

**S3 — PHOTONS**

> Light arrives as **photons**. / Some bounce **off**, / some pass **through**. / Only the **absorbed** ones / free **electrons**.

**S4 — ONE WAY**

> Inside, the cell pushes electrons **one** way. / They gather out **front** / — voltage, / like a **battery**.

**S5 — DIRECT CURRENT**

> Wire it into a **circuit** / and electrons stream **out**, / one **direction**. / That's direct current / — **DC**.

**S6 — THE TURN** *(drop the register here; dry, almost apologetic)*

> **But** — your home doesn't run on **DC**. / Neither does the **grid**. / They want current that **reverses**.

**S7 — THE INVERTER**

> So the **inverter** turns it into **AC** / — the current your walls are **wired** for.

**S8 — PAYOFF + CLOSE**

> From there, it runs your **fridge**, / your **lights**, / the **grid**. //
> No **engine**, / no **moving parts** / — just **light**, / and somewhere electrons can **go**.

---

## 3. Timing map

Speech rate assumption: 2.2 words/second ≈ 131 wpm. All timecodes are absolute from 0.

| Line | Scene | Words | VO in | VO out | Speech | Rate | Room in scene |
|---|---|---|---|---|---|---|---|
| Hook | S1 0.0–7.0 | 12 | 0.5 | 5.9 | 5.4 s | 2.22 | 1.1 s (title) |
| Semiconductor | S2 7.0–16.0 | 18 | 7.3 | 15.6 | 8.3 s | 2.17 | 0.7 s |
| Photons | S3 16.0–27.0 | 16 | 16.4 | 23.9 | 7.5 s | 2.13 | 3.1 s (cascade) |
| One way | S4 27.0–36.0 | 15 | 27.4 | 34.3 | 6.9 s | 2.17 | 1.7 s |
| DC | S5 36.0–45.0 | 15 | 36.4 | 43.4 | 7.0 s | 2.14 | 1.6 s |
| The turn | S6 45.0–55.0 | 16 | 45.0 | 52.3 | 7.3 s | 2.19 | 2.7 s |
| Inverter | S7 55.0–63.0 | 14 | 55.2 | 61.6 | 6.4 s | 2.19 | 1.4 s |
| Payoff | S8 63.0–75.0 | 10 | 63.2 | 67.7 | 4.5 s | 2.22 | — |
| *Beat (no VO)* | S8 | 0 | 67.7 | 69.2 | 1.5 s | — | house lights up |
| Close | S8 63.0–75.0 | 12 | 69.2 | 74.4 | 5.2 s | 2.31 | 0.6 s (end) |
| **Total** | | **128** | | | **58.5 s** | **2.19 avg** | **16.5 s (22 %)** |

Notes for the edit:

- "But" in S6 must land **on** the cut at 45.0, not after it. This is the film's hinge.
- The 1.5 s beat at 67.7–69.2 is intentional and must not be filled.
- The final word ("go") ends at 74.4, leaving 0.6 s of picture before the fade.
- **Conform rule:** the recorded VO is the spine. After the read, scene boundaries shift to the actual in/out points, keeping scene 1 at ≥ 6.5 s and the total at exactly 2250 frames.
- **Counting convention:** 128 is the count of spoken words. A whitespace-split counter returns 133 because the five spaced em-dashes are read as tokens; the dashes are pauses, not words. Verified with a one-off script over §1.

---

## 4. Line-by-line accuracy anchors

Every line's factual basis is recorded in [05-research-sources.md](file:///C:/projects/youtube-generator/solar-explainer/production/05-research-sources.md). Codes: **[DOE]** = energy.gov PV Cells 101, **[EIA]** = eia.gov Photovoltaics and electricity.

| Line | Basis | Note |
|---|---|---|
| "What leaves it is electricity" | [DOE][EIA] | True for a connected, closed circuit — DOE: "As long as sunlight continues to reach the module and the circuit is connected, electricity will continue to be generated." |
| "a semiconductor — mostly silicon, refined from sand" | [DOE] | DOE: main semiconductor is silicon, "found in sand… needs to be refined in a chemical process". ~95 % of panels use crystalline silicon, so "mostly" is supported. |
| "It conducts only when light feeds it energy" | [DOE] | Near-verbatim: "conducts electricity only when energy is provided—by sunlight, in this case". |
| "Some bounce off, some pass through. Only the absorbed ones free electrons" | [EIA] | Near-verbatim: photons "will reflect off the cell, pass through the cell, or be absorbed… Only the photons that are absorbed provide energy". |
| "the cell pushes electrons one way" | [DOE][EIA] | DOE: wafer "processed on both sides to separate the electrical charges and form a diode, a device that allows current to flow in only one direction". EIA: surface treatment makes the front "more receptive… so that the electrons naturally migrate to the surface". |
| "They gather out front — voltage, like a battery" | [EIA] | EIA: charge imbalance between front and back surfaces "creates a voltage potential similar to the negative and positive terminals of a battery". Analogy is the source's own. |
| "electrons stream out, one direction. That's direct current — DC" | [EIA][DOE] | EIA: conductors + external circuit → "electricity flows through the circuit"; "PV cells generate direct current (DC) electricity". |
| "your home doesn't run on DC. Neither does the grid. They want current that reverses" | [EIA] | Deliberately worded as what the home is *not run on*, not a physical impossibility — EIA notes DC *can* charge batteries and run DC devices. The absolute claim was rejected on purpose. |
| "the inverter turns it into AC" | [DOE][EIA] | Both state this directly. |
| "the current your walls are wired for" | [DOE] | DOE: AC "flows into the electric grid and, eventually, connects to the circuit that is your home's electrical system". |
| "runs your fridge, your lights, the grid" | [DOE][EIA] | Home circuits + grid supply are both sourced. |
| "no engine, no moving parts" | [EIA] | Paraphrase of EIA's "a nonmechanical device". Flagged as paraphrase, not quotation. |
| "just light, and somewhere electrons can go" | [DOE] | Summarises the extraction chain: semiconductor → contacts → inverter → circuit. |

---

## 5. Alternates (pick or reject)

**Hooks** — first 5 seconds:

| | Line | Words | Trade-off |
|---|---|---|---|
| H1 *(chosen)* | "Sunlight hits this roof. What leaves it is electricity. Nobody sees how." | 12 | Three short beats, ends on a question without asking one. |
| H2 | "There's a moment, inside this panel, where light stops being light." | 11 | More cinematic; slightly abstract for a cold open. |
| H3 | "The sun is doing the work. This roof is just collecting it." | 12 | Warmest, but it under-sells the mechanism. |

**Closing lines:**

| | Line | Words | Trade-off |
|---|---|---|---|
| C1 *(chosen)* | "No engine, no moving parts — just light, and somewhere electrons can go." | 12 | Land the mechanism and the awe in one breath. |
| C2 | "Nothing in this house is burning. It's only light, going somewhere." | 11 | Softer, more poetic; loses the electron thread. |
| C3 | "Sunlight hits a roof — and what leaves it is your living room." | 11 | Direct callback to H1; riskier, slightly cute. |

---

## 6. Delivery spec for the narrator

- One voice, first person plural avoided, no "guys", no upsell register.
- Measured pace, warm-neutral timbre, low dynamic range — this is a documentary, not a trailer.
- Sentence-final pitch **down**, especially on "electricity", "DC", "go". Avoid the rising "explainer voice".
- "photons", "electrons", "semiconductor", "inverter" are said plainly, never emphasised as big words — the emphasis belongs on *verbs* (bounces, gathers, stream, reverses).
- Record dry, 48 kHz / 24-bit WAV, one stem per scene plus a full take, with 3 takes minimum for S1 and S8.
- Word-level timing export (JSON or TextGrid) is needed to conform the scene boundaries.

## 7. Consistency rules

- Always "panel" on screen, "module" never spoken (DOE and EIA both use "module"; the audience word is "panel"). State it once in the label if used.
- Always "DC" and "AC" after first full naming in S5 and S7.
- "the cell" (singular) for the mechanism, "the roof / this house" for the human scale. Never switch mid-scene.

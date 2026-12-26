# 05 — Research Sources & Fact Record

**Status: reviewed 2026-12-25 — corrected 2026-12-26 (+ same-day follow-up).** This is the fact ledger for the script. The 2026-12-26 pass refined the S3 "enough energy" claim (F9), reframed S4 as charge separation (F11, F25, §4.3), split the payoff into household use vs grid feed (F20, F21), and recorded the AC waveform as illustrative (§4.3). The follow-up **cites [PV] directly for the F9 energy threshold** and makes the payoff's grid-feed clause **conditional** ("can feed the grid", F21, §4.3). Any line in [02-script.md](./02-script.md) that cannot be traced to a row in §3 must be rewritten or cut.

Codes used elsewhere: **[DOE]** = source 1, **[EIA]** = source 2, **[PV]** = source 3.

---

## 1. Sources

### [DOE] — Source 1

| Field | Value |
|---|---|
| Title | *PV Cells 101: A Primer on the Solar Photovoltaic Cell* |
| Publisher | U.S. Department of Energy — Integrated Energy Systems Office |
| URL | https://www.energy.gov/cmei/systems/articles/pv-cells-101-primer-solar-photovoltaic-cell |
| Published | 2019-12-03 |
| Page metadata `dateModified` | 2026-05-15 |
| Retrieved | 2026-12-25, 16:29 UTC |
| Scope | Part 1 of a 2-part primer. Covers how a cell works and why silicon dominates. |

### [EIA] — Source 2

| Field | Value |
|---|---|
| Title | *Photovoltaics and electricity* (Energy Explained) |
| Publisher | U.S. Energy Information Administration |
| URL | https://www.eia.gov/energyexplained/solar/photovoltaics-and-electricity.php |
| Published | undated (statistics inside reference 2025 data) |
| Retrieved | 2026-12-25, 16:29 UTC |
| Scope | PV cell physics, cells → panels → arrays, DC, inverters, applications, efficiency history |

### [PV] — Source 3

| Field | Value |
|---|---|
| Title | *Light Generated Current* (PVCDROM §4, Solar Cell Operation) |
| Authors | Christiana Honsberg and Stuart Bowden |
| Publisher | PVEducation / PVCDROM — an open academic photovoltaics textbook |
| URL | https://www.pveducation.org/pvcdrom/solar-cell-operation/light-generated-current |
| Published | no date stated on the page |
| Retrieved | 2026-12-25, 22:46 UTC |
| Scope | **Used for two things:** the photon-energy threshold for creating an electron-hole pair (F9) and the mechanism behind charge separation — the built-in electric field at the junction — which [DOE] and [EIA] describe but never name (F11, F25). |

Sources 1 and 2 are U.S. government pages; source 3 is an academic textbook, not a vendor, blog or advocacy publication. All three pages contain images credited to NREL, which are **not** reused here. [PV] is a textbook and therefore uses vocabulary — *p-n junction*, *electron-hole pair*, *band gap*, *minority carrier* — that the brief bans on screen and in narration; only the mechanism it states is borrowed, never the words.

---

## 2. Key verbatim passages relied on

**[DOE] — "How a Solar Cell Works"**

> "Solar cells contain a material that conducts electricity only when energy is provided—by sunlight, in this case. This material is called a semiconductor; the 'semi' means its electrical conductivity is less than that of a metal but more than an insulator's. When the semiconductor is exposed to sunlight, it absorbs the light, transferring the energy to negatively charged particles called electrons. The electrons flow through the semiconductor as electrical current, because other layers of the PV cell are designed to extract the current from the semiconductor. Then the current flows through metal contacts—the grid-like lines on a solar cell—before it travels to an inverter. The inverter converts the direct current (DC) to an alternating current (AC), which flows into the electric grid and, eventually, connects to the circuit that is your home's electrical system. As long as sunlight continues to reach the module and the circuit is connected, electricity will continue to be generated."

**[DOE] — "Silicon: The Market Leader"**

> "The main semiconductor used in solar cells, not to mention most electronics, is silicon, an abundant element. In fact, it's found in sand, so it's inexpensive, but it needs to be refined in a chemical process before it can be turned into crystalline silicon and conduct electricity."

> "To make a silicon solar cell, blocks of crystalline silicon are cut into very thin wafers. The wafer is processed on both sides to separate the electrical charges and form a diode, a device that allows current to flow in only one direction. The diode is sandwiched between metal contacts to let the electrical current easily flow out of the cell."

> "About 95% of solar panels on the market today use either monocrystalline silicon or polycrystalline silicon as the semiconductor."

> "A typical residential rooftop solar system has about 30 modules."

**[EIA] — "Photovoltaic cells"**

> "A photovoltaic (PV) cell, commonly called a solar cell, is a nonmechanical device that converts sunlight directly into electricity."

> "Sunlight is composed of photons, or particles of solar energy. These photons contain varying amounts of energy that correspond to the different wavelengths of the solar spectrum."

> "A PV cell is made of semiconductor material. When photons strike a PV cell, they will reflect off the cell, pass through the cell, or be absorbed by the semiconductor material. Only the photons that are absorbed provide energy to generate electricity. When the semiconductor material absorbs enough sunlight (solar energy), electrons are dislodged from the material's atoms. Special treatment of the PV cell's surface during manufacturing makes the front surface of the cell more receptive to the dislodged, or free, electrons so that the electrons naturally migrate to the surface of the cell."

**[EIA] — "The flow of electricity in a solar cell"**

> "The movement of electrons, which all carry a negative charge, toward the front surface of the PV cell creates an imbalance of electrical charge between the cell's front and back surfaces. This imbalance, in turn, creates a voltage potential similar to the negative and positive terminals of a battery. Electrical conductors on the PV cell absorb the electrons. When the conductors are connected in an electrical circuit to an external load, such as a battery, electricity flows through the circuit."

**[EIA] — "PV cells, panels, and arrays"**

> "PV cells generate direct current (DC) electricity. DC electricity can be used to charge batteries that power devices that use DC electricity. Nearly all electricity is supplied as alternating current (AC) in electricity transmission and distribution systems. Devices called inverters are used on PV panels or in PV arrays to convert the DC electricity to AC electricity."

> "The PV cell is the basic building block of a PV system. Individual cells can vary from 0.5 inches to about 4.0 inches across. However, one PV cell can only produce 1 or 2 Watts, which is only enough electricity for small uses, such as powering calculators or wristwatches."

> "PV cells are electrically connected in a packaged, weather-tight PV *panel* (sometimes called a *module*). PV panels vary in size and in the amount of electricity they can produce. Electricity-generating capacity for PV panels increases with the number of cells in the panel or in the surface area of the panel. PV panels can be connected in groups to form a PV *array*."

The hierarchy is explicit in the source: cells are connected **into** a panel, and panels into an array. A panel is a package of cells, not the semiconductor itself.

**[PV] — "Light Generated Current"**

> "The generation of current in a solar cell, known as the 'light-generated current', involves two key processes. The first process is the absorption of incident photons to create electron-hole pairs. Electron-hole pairs will be generated in the solar cell **provided that the incident photon has an energy greater than that of the band gap**."

> "A second process, the collection (separation) of these carriers by the *p-n* junction, prevents this recombination by using a *p-n* junction to spatially separate the electron and the hole. The carriers are separated by the action of the electric field existing at the *p-n* junction. If the light-generated minority carrier reaches the *p-n* junction, it is swept across the junction by the electric field at the junction, where it is now a majority carrier."

> "If the emitter and base of the solar cell are connected together (i.e., if the solar cell is short-circuited), the light-generated carriers flow through the external circuit."

This is the only source in the set that names *why* the charges separate instead of asserting that they do. [DOE] states the outcome — the wafer is "processed on both sides to separate the electrical charges and form a diode" — without giving the mechanism. The same page also states the photon-energy threshold for pair creation ("provided that the incident photon has an energy greater than that of the band gap"), which [DOE] and [EIA] never give as an explicit condition — so [PV] is cited directly for F9 as well as for the separation in F11/F25.

---

## 3. Claim ledger — script line → source

| # | Script line | Claim | Source | Type |
|---|---|---|---|---|
| F1 | "Sunlight hits this roof." | Light arrives at a rooftop array | [DOE] ("solar cells… on rooftops") | Observation |
| F2 | "What leaves it is electricity." | Output of the connected system is electric current | [DOE] final sentence of the mechanism paragraph; [EIA] "converts sunlight directly into electricity" | Paraphrase |
| F3 | "Most panels hold silicon cells" | A panel is a package of interconnected PV cells; the **cells** are the semiconductor | [EIA] "PV cells are electrically connected in a packaged, weather-tight PV *panel* (sometimes called a *module*)"; [EIA] "A PV cell is made of semiconductor material" | **Corrected 2026-12-25.** The previous line, "Each panel is a semiconductor", collapsed the hierarchy; it is gone from the script |
| F4 | "Most panels" hold silicon | Silicon is the dominant semiconductor, not the only one | [DOE] "main semiconductor… is silicon"; "about 95% of solar panels on the market today use either monocrystalline silicon or polycrystalline silicon" | Supported — hence "Most", never "every" |
| F5 | "refined from sand" | Silicon comes from sand and must be refined | [DOE] "found in sand… needs to be refined in a chemical process" | Supported (compressed) |
| F6 | "It conducts only when light feeds it energy" | Conductivity requires an energy input | [DOE] "conducts electricity only when energy is provided—by sunlight, in this case" | Near-verbatim |
| F7 | "Light arrives as photons" | Sunlight consists of photons | [EIA] "Sunlight is composed of photons, or particles of solar energy" | Near-verbatim |
| F8 | "Some bounce off, some pass through" | Photons reflect or transmit without contributing | [EIA] "they will reflect off the cell, pass through the cell, or be absorbed" | Supported |
| F9 | "Only absorbed photons with enough energy free electrons" | Only absorbed photons contribute, and they must carry sufficient energy to dislodge an electron | [PV] "Electron-hole pairs will be generated in the solar cell provided that the incident photon has an energy greater than that of the band gap" — the direct threshold; [EIA] "Only the photons that are absorbed provide energy to generate electricity"; [EIA] "…electrons are dislodged from the material's atoms" | **Corrected 2026-12-26 follow-up** — the sufficient-energy condition is now cited **directly to [PV]** rather than inferred from [EIA]; [EIA] still grounds absorption and dislodgement. The term "band gap" stays out of narration (§4.2). |
| F10 | *(implied by F9 + the S3 visual)* | Electrons are dislodged from the material's atoms | [EIA] "electrons are dislodged from the material's atoms" | Supported |
| F11 | "the cell pulls the freed charges apart" | Something inside the cell **separates the charges** — the freed electron and the gap it leaves move to opposite faces — so the current the cell feeds out goes one direction | [PV] "The carriers are separated by the action of the electric field existing at the *p-n* junction"; [DOE] wafer "processed on both sides to separate the electrical charges and form a diode, a device that allows current to flow in only one direction"; [EIA] "…electrons naturally migrate to the surface" | **Corrected 2026-12-26** — reworded from "the cell pushes electrons one way", which read as a mechanical gate. [PV]'s field is static, so the line now states separation toward opposite faces, not a push through a one-way valve. The .gov pages give the one-direction outcome, [PV] names the separating mechanism. The word "field" is never spoken or labelled, and the band is drawn still (§4.3) |
| F12 | "They gather out front" | Free electrons migrate to the front surface, creating charge imbalance | [EIA] "imbalance of electrical charge between the cell's front and back surfaces" | Supported |
| F13 | "voltage, like a battery" | Imbalance creates a voltage potential, comparable to battery terminals | [EIA] "creates a voltage potential similar to the negative and positive terminals of a battery" | Source's own analogy |
| F14 | "Wire it into a circuit and electrons stream out" | Conductors + external circuit → current flows | [EIA] "When the conductors are connected in an electrical circuit to an external load… electricity flows through the circuit" | Supported |
| F15 | "one direction. That's direct current — DC" | PV cells produce DC | [EIA] "PV cells generate direct current (DC) electricity"; [DOE] diode one-direction statement | Supported |
| F16 | "your home doesn't run on DC. Neither does the grid." | Homes and distribution systems are supplied with AC | [EIA] "Nearly all electricity is supplied as alternating current (AC) in electricity transmission and distribution systems" | Careful paraphrase — see §4.1 |
| F17 | "They want current that reverses" | AC alternates direction | [EIA] AC/DC contrast; [DOE] "inverter converts the direct current (DC) to an alternating current (AC)" | Supported (plain-language gloss) |
| F18 | "the inverter turns it into AC" | The inverter performs DC→AC conversion | [DOE] and [EIA] both state it | Direct |
| F19 | "the current your walls are wired for" | AC reaches the home's electrical circuit | [DOE] "flows into the electric grid and, eventually, connects to the circuit that is your home's electrical system" | Supported |
| F20 | "it runs your fridge, your lights" | The electricity **powers household loads (consumption)** | [DOE] home circuit; [EIA] "power individual homes" | Supported (appliances are illustrative, not a claim about specific devices). Now the *consumption* half of the payoff sentence |
| F21 | "can feed the grid" | Surplus output **can** be fed into the grid (export), distinct from what the home consumes | [EIA] "supply electric power grids"; "most PV systems in the United States are grid-connected" | **Corrected 2026-12-26 follow-up** — the earlier "feeds the grid" read as unconditional; not every system exports. Now "can feed the grid", framed as surplus on a grid-connected install (see §4.3). Sources unchanged |
| F22 | "no moving parts in the cell" | The cell's conversion is nonmechanical | [EIA] "A photovoltaic (PV) cell… is a nonmechanical device" | **Paraphrase, scope corrected 2026-12-25** — "moving parts" appears in neither source, and the claim is now attached to the cell, which is the subject of the sentence it comes from. It is not a claim about inverters, mounts or tracking systems |
| F23 | "just light, and somewhere electrons go" | Summary of the absorption → extraction → contacts → circuit chain | [DOE], [EIA] collectively | Rhetorical summary of F6–F14 |
| F24 | (S2 inset) sand → ingot → wafer → cell | Manufacturing sequence | [DOE] "blocks of crystalline silicon are cut into very thin wafers" after refining | Supported; the "ingot" word is not in the source and appears only in the visual, not in VO or labels |
| F25 | *(S4 visual, never spoken)* light frees a **pair** — an electron and the gap it leaves — and the static band sends the two **to opposite faces** | Photo-generation creates electron-hole pairs, which the junction field then separates | [PV] "the absorption of incident photons to create electron-hole pairs"; "separated by the action of the electric field existing at the *p-n* junction" | Supported (image only). The term is never said, never labelled; the band is drawn static and only the two halves move (§4.3) |
| F26 | *(S4 visual + S5)* the collected carriers flow through the external circuit | Contacts collect; a connected path carries the current out | [PV] "the light-generated carriers flow through the external circuit"; [DOE] "the current flows through metal contacts—the grid-like lines on a solar cell" | Supported |

## 4. Accuracy decisions taken while writing

### 4.1 Why S6 says "your home doesn't run on DC" and not "a house can't use DC"
[EIA] explicitly notes the opposite is partly true: *"DC electricity can be used to charge batteries that power devices that use DC electricity."* An absolute claim would be wrong. The line is phrased as what a home is *not supplied with*, which is exactly what [EIA] supports ("Nearly all electricity is supplied as AC…").

**The S6 visual was changed for the same reason.** An earlier draft showed a DC plug failing to fit a household socket. No approved source describes current as having a shape a connector can mismatch, and the reading is physically misleading: plug geometry is a standards decision, not a property of DC or AC. What the sources do say is that homes are *supplied* differently — [EIA]: "Nearly all electricity is supplied as alternating current (AC) in electricity transmission and distribution systems" — and that "Devices called inverters are used on PV panels or in PV arrays to convert the DC electricity to AC electricity". S6 now shows exactly that: a flat cyan trace and an amber wave swinging above and below one shared zero axis, held still for 1.5 s so the difference is a shape comparison rather than a gag. The same constraint that limited the wording also retired the metaphor — and it removes any need for a country-specific outlet face (brief D4).

### 4.2 Claims deliberately **excluded** — do not re-add without a source

| Excluded claim | Why |
|---|---|
| "Sixty times a second" / 50–60 Hz | Neither approved source states grid frequency. Would also require country context. |
| "Light takes 8 minutes to reach Earth" | True physics, but absent from both approved sources — and it was the tempting hook. Rejected rather than cited from memory. |
| Efficiency percentages (18–22 %, "approaching 25 %", 32 % theoretical max, <10 % in the 1980s) | Both sources give **different** numbers on different bases (see §5). Any on-screen figure invites a correction the film cannot footnote. |
| Cost, payback period, savings, incentives, net metering | [EIA] mentions net metering only as a policy driver; no figures in either source. |
| CO₂, emissions, "clean energy" comparisons | Out of scope: the film is mechanism, not advocacy. Neither source quantifies it. |
| "Solar panels last 25–30 years" / degradation rates | Not in either source. |
| "The first solar cell was made in 1954 at Bell Labs" | [EIA] does support it, but it is history, not mechanism — cut for runtime. |
| "30 modules on a typical roof" | [DOE] supports it; unused because it is a statistic the visuals don't need. Kept available (§6). |
| Bandgap, p-type/n-type doping terminology, depletion region | Real and sourced — [PV] states them plainly — but [DOE] defers bandgap to Part 2, and naming them would be jargon the brief forbids. The animation implies the effect without the vocabulary. |
| "Electric field", "diode", "junction", "electron-hole pair" as **spoken lines or on-screen labels** | The mechanism is now sourced ([PV], F11/F25), but the words are not the point of a 75-second film. The field is drawn as a **static gradient band** — not a moving or one-way flow; the pair is drawn as a dot and its gap separating toward opposite faces. Neither is named. |
| A plug/socket misfit as the DC-vs-AC explanation | Not in any source, physically misleading, and it needs a country-specific outlet face. Withdrawn 2026-12-25 — see §4.1. |
| "No moving parts" applied to the whole installation | [EIA] says *nonmechanical device* about the **cell**. Inverters, optimisers and tracking systems can move or switch; the film no longer implies otherwise. |

### 4.3 Simplifications accepted (and why they are honest)
- **"Some bounce off, some pass through"** — [EIA] frames these as three possible fates of a photon, not as proportions. The animation shows a handful of each; it must not be staged so that the counts look like a ratio.
- **The field-band beat in S4** — [DOE] says the wafer is "processed on both sides to separate the electrical charges and form a diode, a device that allows current to flow in only one direction", and [PV] names what does the separating: carriers "are separated by the action of the electric field existing at the *p-n* junction" and, if they reach it, "is swept across the junction by the electric field at the junction". That field is a **static** spatial feature of the junction, so the animation draws a **fixed gradient band** and animates only the charges — the electron and its gap move apart **toward opposite faces** — while the band itself never moves, scrolls or flows. [DOE]'s "one direction" describes the external circuit the separated carriers then feed, not a moving gate. The earlier valve reading — electrons reaching a gate and being refused passage back — is withdrawn: no source in the set describes a barrier that rejects carriers, and the image implied a component that is not there.
- **The pair glyph in S4 beat 1** — [PV] states that absorption involves "the absorption of incident photons to create electron-hole pairs". The animation shows an electron leaving its lattice position with the amber gap it left travelling the other way, and never names either figure in VO or a label. Showing the partner is the accurate form of "knocks an electron loose"; a dot appearing from nothing would imply charge is created rather than separated.
- **Electrons shown moving through the wire in S5** — [EIA] describes electron movement toward the front surface and current flowing through the circuit. The steady-march image is standard, but the film never claims electrons physically travel from roof to fridge.
- **The AC waveforms in S6–S7 are illustrative, not a frequency-accurate simulation.** [DOE] and [EIA] state only that an inverter converts DC to AC and that homes are supplied with AC; neither gives a mains frequency, and §4.2 excludes any Hz figure. The drawn sine's crest count and spacing are chosen for composition and legibility, so nothing in S6 or S7 should be read as a measurement of 50/60 Hz or any rate.
- **"Can feed the grid" is conditional, not a claim that every system exports.** [EIA] supports grid-connected export ("supply electric power grids"; "most PV systems in the United States are grid-connected"), but not universal export — an off-grid system, or one consuming all its own output, sends nothing back. The payoff says "can feed the grid," and the S8 grid-zone visual reads as a *possible* surplus path, not a flow that must occur.

## 5. Conflict noted between the two sources

[DOE] says the best commercial panels are "around 18% to 22%" efficient, with a ~32% theoretical ceiling for silicon. [EIA] says commercial module efficiency is "now approaching 25% for state-of-the art modules", with experimental cells near 50%. They differ in *unit* (cell vs module, "best commercial" vs "state-of-the-art") as well as value. **Resolution: no efficiency figure appears anywhere in this film.** If one is later required, [EIA]'s module number is the safer citation because it is stated for modules and is more recently framed. Transcription note: the page prints *state-of-the art* with one hyphen in that sentence and *25%* with no space, and both are reproduced above as rendered — which changes nothing, since no efficiency figure appears in the film.

## 6. Verified facts held in reserve

Available if a scene needs more weight, all already sourced:

| Fact | Source |
|---|---|
| One PV cell produces only 1–2 W — enough for a calculator or wristwatch | [EIA] |
| Cells range 0.5–4.0 inches across | [EIA] |
| A typical residential rooftop system has ~30 modules | [DOE] |
| Panels produce the most electricity when directly facing the sun; tracking systems exist but are expensive | [EIA] |
| Heat, dirt and shade reduce real-world conversion efficiency | [DOE] |
| Bifacial cells capture light on both sides | [DOE] |
| Grid-connected rooftop PV has been the dominant US configuration since 2004 | [EIA] |
| Some PV cells can also convert artificial light into electricity | [EIA] |

## 7. Process record

- All three pages were fetched on 2026-12-25 and read as rendered article text.
- The [DOE] page required a second pass because the initial fetch was truncated by page furniture (navigation, analytics); the article body was recovered from the saved source at the heading "How a Solar Cell Works" / "Silicon: The Market Leader".
- No blog, vendor or advocacy source was consulted, and no figure in this film comes from model memory. The one non-government page is the academic textbook recorded as [PV].
- Every quotation above was transcribed from the fetched page text, not paraphrased from recall.
- **A third source was added on 2026-12-25 for one sentence only.** The correction to S4 required a citation for *why* charges separate. [DOE] and [EIA] were searched for the phrase "electric field" and neither uses it; they assert the separation and the one-way behaviour without a mechanism. [PV] states it, so [PV] is cited for that mechanism alone and its textbook vocabulary stays excluded (§4.2). No other line in the film depends on it.
- **NASA's solar-cell explainer was considered and rejected.** Its relevant passage surfaced only through search-result wrappers and third-party caches; the canonical URL returned 404 when checked, so no stable citation could be recorded for it. Nothing was quoted from memory in its place.
- **The valve and plug/socket readings were withdrawn as unsourced, not merely weak.** Neither metaphor appears in any source in this ledger, and each had been carrying a physical claim the sources do not make ("electrons are blocked from returning", "AC is a different fitting"). The S4 and S6 visuals were re-drawn from the sourced behaviour instead.
- **Wording changes were re-checked against the sources, not just against each other.** [EIA] was fetched a second time on 2026-12-25, 23:02 UTC, after the rewrites, and these sentences were confirmed on the live page verbatim: "is a nonmechanical device that converts sunlight directly into electricity"; "A PV cell is made of semiconductor material."; "The PV cell is the basic building block of a PV system."; "PV cells are electrically connected in a packaged, weather-tight PV *panel* (sometimes called a *module*)."; "Nearly all electricity is supplied as alternating current (AC) in electricity transmission and distribution systems."; "Devices called *inverters* are used on PV panels or in PV arrays to convert the DC electricity to AC electricity." That covers F3, F16, F18 and F22. Both rewrites kept their original word counts (18 and 12), so at that pass the then-128-word total, every VO window and the whole frame table were unchanged.
- **Second correction pass, 2026-12-26 (+ follow-up) — no new source required.** Three spoken lines were reworded and one refined further: S3 adds the "enough energy" condition (16→18 words, F9 — now cited **directly** to [PV], whose Light-Generated-Current page states the band-gap threshold, not just inferred from [EIA]); S4 is reframed from a one-way push to charge separation (15→16 words, F11); and S8's payoff first split household use from grid feed then made the grid clause **conditional** — "feeds the grid" → "can feed the grid" (10→12 words, F20/F21). Spoken words 128→**133**; the five spaced em-dashes are unchanged, so a whitespace-split counter returns **138**. Scene start/end boundaries, the master frame table, the 2250-frame total, the 67.7–69.2 s beat and the closing fade are all unchanged — only the S3/S4 out-points, the derived per-line rates and the narration-free total were recomputed (**16.5 s→15.0 s, 22.0 %→20.0 %**). The conditional payoff word added **no** speech time: its 63.2→67.7 s window is fixed, so its rate rises to 2.67 w/s (the film's fastest line) while total speech stays 60.0 s and narration-free stays 15.0 s. Every change traces to [EIA] and [PV] already in this ledger; the S4 field is documented as static and the AC waveform as illustrative (§4.3).

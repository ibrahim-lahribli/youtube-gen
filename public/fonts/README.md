# Fonts — P4 local assets & provenance

Two variable-instance WOFF2 files, subsetted to the latin range, downloaded
once from the Google Fonts webfont CDN (gstatic) by the P4 implementer — see
"Source channel status" below; the channel is **pending owner ratification**.
After the download both files are local-only: loaded at render time by
`src/fonts.ts` via `staticFile()` + the CSS Font Loading API — no network font
access, no Google Fonts `<link>`, no `@remotion/google-fonts`.

| File | Family | Weight range registered | Styles | Source URL (downloaded 2026-12-27) | Upstream version | Licence | SHA-256 |
|---|---|---|---|---|---|---|---|
| `newsreader-latin.woff2` | Newsreader | 400–600 (file axes: wght 200–800, opsz 6–72) | normal | https://fonts.gstatic.com/s/newsreader/v26/cY9AfjOCX1hbuyalUrK4397yjA.woff2 | v26 (gstatic path) | SIL OFL 1.1 — see `OFL-Newsreader.txt` (Copyright 2020 The Newsreader Project Authors, github.com/productiontype/Newsreader) | `6e4f2958c3a7c4a80acde4e5a679abe7e01bc1e30b92be3c7a8b696ef401d101` |
| `ibm-plex-sans-latin.woff2` | IBM Plex Sans | 500–600 (file axes: wght 100–700) | normal | https://fonts.gstatic.com/s/ibmplexsans/v23/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxeKYY.woff2 | v23 (gstatic path) | SIL OFL 1.1 — see `OFL-IBM-Plex-Sans.txt` (Copyright © 2017 IBM Corp. with Reserved Font Name "Plex") | `e2291e842cf5af167122a22881a740c7f2dda7716f1e8cd76680264f4a859470` |

## Source channel status (owner decision pending)

No recorded owner decision authorises the gstatic download channel; the P4
handoff restriction "No Google Fonts" is not defined in any repo artefact as a
sourcing ban, and the repo-level rules only forbid network access at render
time and `@remotion/google-fonts`. Until the owner either ratifies gstatic as
the acquisition channel or requires the official upstream sources, gstatic is
**implementer-chosen, not approved**. The family, weight and licence decisions
below are owner-approved and unaffected. Exact official (non-gstatic) upstream
alternatives — repos, canonical file URLs, SHA-256, licence texts — are
recorded in `.review/p4/font-source-provenance.md`. Both fonts are SIL OFL 1.1,
which permits any redistribution channel, so this is a policy question, not a
licensing one.

## Decisions recorded with these assets (owner, 2026-12-27)

- **Weights**: only the approved ranges are registered in `src/fonts.ts`
  (Newsreader 400–600, Plex 500–600) even though the variable files carry wider
  axes — unapproved weights must not resolve.
- **Plex 400 gap**: no 400 face is registered; text at weight 400 resolves to
  Medium 500 by CSS font-matching. Accepted deliberately; confirmed legible in
  the P4 QA stills.
- **Newsreader italic**: deferred — the storyboard S8 closing line is
  text-free. Enabling it is one file + one row in `src/fonts.ts`.
- **Glyph coverage** (verified by parsing each file's cmap): ASCII letters,
  digits, `?`, `+`, `−` (U+2212), `’`, `—` are present. `→` (U+2192) is **not**
  in the latin subset of either font; it renders from the approved system-sans
  fallback (FNT-3), identical to pre-P4 behavior.
- **Fallback semantics — two distinct cases**: a *missing glyph* (e.g. `→`) is
  an accepted design outcome and paints from the system-sans fallback; a
  *font-loading failure* is not — `src/fonts.ts` hard-stops renders via
  `cancelRender` (and paints an alert banner + console error in preview, where
  `delayRender` is documented as a no-op). The fallback stacks in `src/tokens.ts`
  can therefore only ever appear for (a) out-of-subset glyphs while the faces
  are loaded, or (b) briefly in preview if a face had not loaded yet; CLI
  renders never fall back silently.

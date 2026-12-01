# SAT Math — 3-Day Pattern Mastery Sprint

A browser-based SAT Math practice app built around the user's licensed local question-bank PDF. The original PDF is selected in the browser and rendered locally; question pages are not copied into the repository.

## Run locally

1. Install the PDF manifest dependency:

   ```bash
   python3 -m pip install -r requirements.txt
   ```

2. Generate the metadata-only manifest from the source PDF:

   ```bash
   python3 scripts/build_bank.py "/path/to/questionbank-export-2026-11-19.pdf"
   ```

3. Start the local web server from the repository root:

   ```bash
   python3 -m http.server 8000
   ```

4. Open `http://localhost:8000`, then select the same PDF using **Load question PDF**.

The app uses PDF.js from a CDN to render the chosen page in the browser. An internet connection is required for PDF.js and fonts. The PDF itself is not uploaded by this app.

## Source-bank audit

The supplied export contains **642 pages and 610 unique Question IDs**. It has 387 multiple-choice questions and 223 student-produced-response (grid-in) questions. All 610 questions are tagged **Hard** in the source export; the app does not infer additional difficulty levels.

| Domain | Source questions | Selected | Reserve | Selection share |
|---|---:|---:|---:|---:|
| Algebra | 147 | 28 | 119 | 35% |
| Advanced Math | 198 | 28 | 170 | 35% |
| Problem-Solving and Data Analysis | 113 | 12 | 101 | 15% |
| Geometry and Trigonometry | 152 | 12 | 140 | 15% |
| **Total** | **610** | **80** | **530** | **100%** |

The four domain quotas mirror the College Board's approximate SAT Math domain weights. The selected practice set contains 60 MCQ and 20 grid-in items; this response-format mix is a selection choice, not a claim about an official SAT format percentage.

## Three-day sprint · December 2–4, 2026

The former 5-day / 375-question plan (75 questions per day) has been replaced by **80 representative questions across three days**:

| Day | Date | Total | MCQ | Grid-in | Algebra | Advanced Math | PSDA | Geometry |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 — Recognize the structure | Dec 2 | 27 | 20 | 7 | 9 | 10 | 4 | 4 |
| 2 — Repeat with changed representations | Dec 3 | 27 | 20 | 7 | 10 | 9 | 4 | 4 |
| 3 — Transfer and exam execution | Dec 4 | 26 | 20 | 6 | 9 | 9 | 4 | 4 |
| **Total** | | **80** | **60** | **20** | **28** | **28** | **12** | **12** |

All 19 source skills are represented. Daily question IDs and skill quotas are stored in `data/study-plan.json`. Each day includes all four SAT domains rather than isolating one domain on a single day.

## Pattern audit and mastery method

Each of the 19 skill cards contains:
- recurring problem patterns observed in the source skill;
- the prerequisite concepts and techniques to review;
- the mathematical invariant that should remain true when a question changes;
- a transfer check that changes numbers, wording, context, or representation.

Selection combines per-skill quotas with a greedy TF-IDF marginal-novelty pass over readable question stems and rationales (word unigrams and bigrams). The selected set's maximum within-skill cosine similarity is 0.306; no selected pair reached 0.95. This is a **textual redundancy audit**, not proof that two questions test different mathematics. Equations, symbols, tables, graphs, and diagrams may be embedded as visual content, so the PDF must still be consulted for the actual question.

A skill should be marked **Mastered** only after all three conditions are met:
1. solve its selected examples without relying on a worked rationale;
2. explain the invariant mathematical structure, rather than just naming a procedure;
3. solve a fresh reserve question after changing at least one number, context, or representation.

Use the reserve set to test transfer or repair a genuinely weak pattern. It is not a second mandatory workload: 530 unselected items remain available as targeted practice.

## Features

- Interactive A–D selection and numeric grid-in answer entry.
- Automatic checking, fraction/decimal equivalence, browser-local progress, accuracy, bookmarks, domain/skill filters, random questions and navigation.
- Question rendering clipped before the source answer/rationale section.
- Three-day selected set, full bank, and reserve study-set switching.
- Per-day tabs with domain and completion counts.
- 19 pattern cards with materials, invariants, transfer checks, and locally saved mastery status.
- Domain-specific error checklist with source PDF page references.
- Curated Indonesian explanations and Desmos-only guides for the first six Question IDs. For other IDs, the app copies a source-specific prompt containing the Question ID and PDF page to prepare an Indonesian rationale paraphrase and Desmos walkthrough.

## Project files

- `index.html`, `app.js`, `styles.css` — web app
- `scripts/build_bank.py` — creates a metadata-only manifest from the local PDF
- `data/questions.json` — generated locally and ignored by Git
- `data/study-plan.json` — committed metadata-only 3-day selection, pattern audit, skill taxonomy, and Question IDs
- `data/desmos-solutions.json` — curated guides keyed by Question ID

The manifest contains IDs, page numbers, domain/skill metadata, crop boundaries and answer keys. The study plan stores Question IDs and selection metadata only; it does not contain question wording or page images. The source PDF is selected in the browser and remains local. **Do not commit the source PDF or page-image copies to this repository.**

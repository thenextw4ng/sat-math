# SAT Math — 3-Day Source-Representative Pattern Sprint

A local browser-based practice app for a supplied SAT Math question-bank PDF. The 120-question sprint is deliberately selected from the full 610-question source bank as a **pattern-family sampler**: it touches every identified source family at least once, then uses the remaining questions as unseen transfer tests.

The selection is not an official College Board taxonomy or a guarantee that completing 120 questions makes all 490 reserve questions automatic. The custom pattern labels are rule-assisted groupings derived from question prompts and rationales.

## Run locally

1. Install the manifest dependency:

   ```bash
   python3 -m pip install -r requirements.txt
   ```

2. Build the metadata-only question manifest:

   ```bash
   python3 scripts/build_bank.py "/path/to/questionbank-export-2026-11-19.pdf"
   ```

3. Start a local web server:

   ```bash
   python3 -m http.server 8000
   ```

4. Open `http://localhost:8000`, then use **Load question PDF** to select the same source PDF.

The PDF is rendered locally in the browser with PDF.js. It is not uploaded by the app. The app loads three compact gzip-compressed study-plan data files and uses the browser's `DecompressionStream` API.

## What is in the source bank?

The supplied export has **642 pages and 610 unique Question IDs**. The source counts are:

| Source domain | Questions | Share |
|---|---:|---:|
| Algebra | 147 | 24.1% |
| Advanced Math | 198 | 32.5% |
| Problem-Solving and Data Analysis | 113 | 18.5% |
| Geometry and Trigonometry | 152 | 24.9% |
| **Total** | **610** | **100%** |

The source response formats are **386 MCQ (63.3%)** and **224 student-produced response (SPR / grid-in, 36.7%)**. All 610 questions are labelled **Hard** in the export. Consequently, this question bank does not represent the official SAT's full difficulty distribution.

## The 120-question selection

The sprint selects **120 questions (40 per day)** and leaves **490 questions in reserve**. It represents **all 89 custom pattern-family labels (89/89)** detected in the source export.

| Domain | Source | Selected | Reserve |
|---|---:|---:|---:|
| Algebra | 147 | 28 | 119 |
| Advanced Math | 198 | 36 | 162 |
| Problem-Solving and Data Analysis | 113 | 28 | 85 |
| Geometry and Trigonometry | 152 | 28 | 124 |
| **Total** | **610** | **120** | **490** |

| Format | Source | Selected | Reserve |
|---|---:|---:|---:|
| MCQ | 386 | 76 | 310 |
| SPR / grid-in | 224 | 44 | 180 |
| **Total** | **610** | **120** | **490** |

The selection is source-informed, not a reproduction of official SAT domain weights. Domain and skill representation are balanced against the 610-question PDF and the need to include all 89 custom families. The MCQ/SPR ratio matches the source ratio.

### Three-day execution plan · December 2–4, 2026

| Day | Focus | MCQ | SPR | Algebra | Advanced Math | PSDA | Geometry |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 — Core structure | Build the model and state the invariant | 25 | 15 | 10 | 12 | 9 | 9 |
| 2 — Representation transfer | Translate between words, equations, graphs, tables, and diagrams | 25 | 15 | 9 | 12 | 9 | 10 |
| 3 — Mixed transfer | Independent mixed solving and error analysis | 26 | 14 | 9 | 12 | 10 | 9 |
| **Total** | | **76** | **44** | **28** | **36** | **28** | **28** |

**Day 1 — Core structure.** Before calculating, identify what is asked, the likely pattern family, and the equation/function/ratio/root condition/geometric relation that governs the problem. Explain why the method works.

**Day 2 — Representation transfer.** Translate between verbal descriptions, symbolic expressions, graphs, tables, and geometry diagrams. State what is read directly and what must be calculated. Convert visual information into the underlying mathematical relationship.

**Day 3 — Mixed transfer.** Solve independently without opening the rationale. Classify each error as pattern recognition/concept, representation reading, model setup, algebraic manipulation, arithmetic, or time management. Then test weak families using a fresh reserve question.

The daily allocation is a learning design for this hard-question bank, not official SAT section pacing.

## Pattern-family coverage

The plan groups the source into **89 rule-assisted micro-pattern families** inside the 19 source skill labels. Examples include translating a context into an equation, classifying a linear system by intersections, matching an exponential multiplier to repeated change, rewriting exponents/radicals, conditional probability from a two-way table, sampling and margin-of-error interpretation, and geometric relations from a diagram.

The dashboard's **89-family coverage table** displays, for every family:
- how many source questions were assigned to the family;
- how many were selected for the 120-question sprint;
- how many remain in the 490-question reserve;
- selected Question IDs, with a shortcut to open a selected representative.

The 89 labels are **not official College Board categories**. They are pragmatic groupings generated from the source prompt/rationale patterns with rule-assisted classification. A single family can contain genuine variants; therefore, family coverage does not imply that every sub-variant has been practiced.

**60 of the 89 families have only one selected representative.** This is unavoidable in a 120-question sampler spanning 89 families. For those families in particular, use at least one unseen reserve item as a transfer test.

## Representation and context audit of the selected 120

All 120 selected prompt pages were reviewed in rendered PDF contact sheets, with manual corrections to obvious keyword-only false positives. Each item receives one dominant primary-representation label and a separate context-proxy label.

| Primary representation | Count |
|---|---:|
| Abstract symbolic | 44 |
| Contextual text/formula | 40 |
| Table | 15 |
| Geometry diagram | 12 |
| Graph | 9 |
| **Total** | **120** |

There are **36/120 (30%) visually presented graph, table, or diagram questions** in the selected set.

The separate context-proxy classification is **56 contextual / 64 abstract**. These numbers describe only the 120 selected questions; the full 610-question contextual/abstract distribution has not been established. Context proxy is a rule-assisted classification, not an official SAT category.

## Mastery and transfer protocol

A pattern family should be marked provisionally mastered only after all three checks:

1. Independently solve its selected representative without opening the source rationale.
2. Explain the invariant mathematical structure, not just the sequence of steps.
3. Solve at least one **fresh reserve question** from the same family after a change in value, wording, context, or representation.

Do not assume the remaining 490 questions will be easy automatically. The selected set is meant to build broad pattern recognition; the reserve is deliberately retained for unseen transfer checks, especially where a family has only one selected example or the selected question was slow, guessed, or incorrect.

## App features

- 3-day selected sprint, complete 610-question bank, and 490-question reserve views.
- Daily tabs, daily focus and task instructions, and completion counts.
- Per-question micro-pattern label and source / selected / reserve family counts.
- Full 89-family coverage table with selected Question IDs and an **Open** shortcut.
- PDF page rendering clipped before the answer/rationale section.
- A–D multiple-choice selection and SPR numeric entry.
- Automatic answer checking, accepted fraction/decimal equivalents, bookmarks, progress and accuracy saved locally in the browser.
- Skill and domain filtering, search by skill or Question ID, and navigation.
- Desmos link and source-specific explanation prompt.

## Project data files

- `index.html`, `app.js`, `styles.css` — browser app.
- `scripts/build_bank.py` — builds the metadata-only question manifest from the local PDF.
- `data/questions.json` — generated locally and ignored by Git.
- `data/sprint-core.json.gz` — selection objective, source/selected distributions, day schedules, and mastery protocol.
- `data/sprint-patterns.json.gz` — skill labels, 89 family groups, source/selected/reserve counts, and family-to-question mapping.
- `data/sprint-audit.json.gz` — per-question context/representation/day audit and day-level metrics.
- `data/desmos-solutions.json` — curated Desmos guides.

The compressed plan files contain metadata and Question IDs, not question wording or PDF page images. Do not commit the source PDF or page-image copies to this repository.

## Official references

- College Board, [The Math Section: Overview](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview)
- College Board, [Digital SAT Suite Assessment Framework](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf)

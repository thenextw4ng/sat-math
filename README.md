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

The supplied export contains **642 pages and 610 unique Question IDs**. It has 387 multiple-choice questions and 223 student-produced-response (SPR / grid-in) questions. All 610 questions are tagged **Hard** in the source export; the app does not infer additional difficulty levels.

| Domain | Source | Selected | Reserve | Selected share |
|---|---:|---:|---:|---:|
| Algebra | 147 | 42 | 105 | 35% |
| Advanced Math | 198 | 42 | 156 | 35% |
| Problem-Solving and Data Analysis | 113 | 18 | 95 | 15% |
| Geometry and Trigonometry | 152 | 18 | 134 | 15% |
| **Total** | **610** | **120** | **490** | **100%** |

The selection follows the College Board's approximate SAT Math content-domain weights. The selected practice set contains **90 MCQ and 30 SPR** questions (75% / 25%), matching the College Board's approximate operational response-format distribution. These are practice-set quotas, not a claim that the exact same domain-by-format combination appears on every test form.

## Three-day sprint · December 2–4, 2026

The previous 5-day / 375-question workload has been replaced by **120 selected questions: 40 per day**. This is a focused hard-question pattern set, not a complete adaptive SAT mock test.

| Day | Focus | Total | MCQ | SPR | Algebra | Advanced Math | PSDA | Geometry |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 — Recognize the structure | Identify the model before calculating | 40 | 30 | 10 | 14 | 14 | 6 | 6 |
| 2 — Change representations | Recognize the same structure in a new form | 40 | 30 | 10 | 14 | 14 | 6 | 6 |
| 3 — Transfer and execute | Solve independently, then test a fresh variant | 40 | 30 | 10 | 14 | 14 | 6 | 6 |
| **Total** | | **120** | **90** | **30** | **42** | **42** | **18** | **18** |

Each day is split into 30 multiple-choice and 10 student-produced-response questions. Each day also includes all four SAT domains. The precise domain/format split inside a day is recorded in `data/study-plan.json`.

All **19 source skills** are covered with quotas scaled to how often each skill appears in the source bank. The app shows the daily focus, tasks, and review guidance, plus the Question IDs and PDF page references associated with each skill.


## Context and representation audit · completed for all 120 selected questions

Each selected prompt page was visually reviewed and assigned two independent labels:

1. **Context:** contextual means an explicit real-world, scientific, economic, social, or operational setting; abstract means a mathematical relationship without an applied setting.
2. **Primary representation:** exactly one dominant prompt form is recorded: graph, table, geometric diagram, contextual text/formula, or abstract symbolic/geometric text. Context is cross-cutting: a graph about a real-world situation is both a graph representation and a contextual question.

### Overall results

| Audit dimension | Count | Share |
|---|---:|---:|
| Contextual | 63 | 52.5% |
| Abstract | 57 | 47.5% |
| Graph as primary representation | 14 | 11.7% |
| Table as primary representation | 7 | 5.8% |
| Geometric diagram as primary representation | 4 | 3.3% |
| Contextual text/formula as primary representation | 52 | 43.3% |
| Abstract symbolic/geometric text as primary representation | 43 | 35.8% |

There are **25 visually presented graph/table/diagram questions (20.8%)**. The primary-representation categories are mutually exclusive and sum to 120. The contextual/abstract labels are separate and therefore do not sum with those categories.

Contextual/abstract split by day is also reasonably balanced: Day 1 has 19 contextual / 21 abstract, Day 2 has 21 / 19, and Day 3 has 23 / 17. Every day contains 30 MCQ and 10 SPR questions.

### Representation audit by source skill

| Source skill | Selected | Contextual / abstract | Primary representations |
|---|---:|---:|---|
| Linear equations in one variable | 6 | 4 / 2 | 4 contextual text, 2 abstract symbolic |
| Systems of two linear equations | 12 | 6 / 6 | 3 graph, 6 contextual text, 3 abstract symbolic |
| Linear equations in two variables | 9 | 6 / 3 | 4 graph, 1 table, 3 contextual text, 1 abstract symbolic |
| Linear functions | 9 | 9 / 0 | 8 contextual text, 1 graph |
| Linear inequalities | 6 | 4 / 2 | 4 contextual text, 1 graph, 1 abstract symbolic |
| Nonlinear functions | 22 | 11 / 11 | 8 abstract symbolic, 10 contextual text, 2 graph, 2 table |
| Nonlinear equations and systems | 13 | 2 / 11 | 11 abstract symbolic, 2 contextual text |
| Equivalent expressions | 7 | 0 / 7 | 7 abstract symbolic |
| Percentages | 5 | 5 / 0 | 5 contextual text |
| One-variable data | 4 | 4 / 0 | 2 table, 2 contextual text |
| Ratios, rates, proportional relationships, and units | 3 | 3 / 0 | 3 contextual text |
| Two-variable data | 2 | 2 / 0 | 1 table, 1 graph |
| Probability and conditional probability | 2 | 2 / 0 | 1 table, 1 contextual text |
| Inference from sample statistics and margin of error | 1 | 1 / 0 | 1 contextual text |
| Evaluating statistical claims | 1 | 1 / 0 | 1 contextual text |
| Right triangles and trigonometry | 5 | 1 / 4 | 4 abstract symbolic/geometric text, 1 geometric diagram |
| Circles | 5 | 0 / 5 | 3 abstract symbolic, 1 graph, 1 geometric diagram |
| Area and volume | 4 | 2 / 2 | 2 contextual text, 1 abstract symbolic, 1 graph |
| Lines, angles, and triangles | 4 | 0 / 4 | 2 abstract symbolic/geometric text, 2 geometric diagrams |

### What the audit says about representativeness

**Strong representation spread:** systems of linear equations, linear equations in two variables, nonlinear functions, circles, and two-variable data include more than one primary representation. Nonlinear functions has the broadest spread, including contextual models, symbolic forms, graphs, and tables.

**Narrower representation spread:** percentages and ratios/rates are all contextual-text items in this selected set. Equivalent expressions is entirely symbolic, which is natural for that skill, but the selected examples should still be distinguished by transformation type rather than treated as one repeated template. Nonlinear equations are mostly symbolic, with two applied formula rearrangements.

**Insufficient within-skill sample:** inference from sample statistics and evaluating statistical claims each have only one selected question. One item establishes basic skill coverage but cannot demonstrate pattern or representation mastery. A fresh reserve question is mandatory for these skills.

The set therefore has a balanced contextual/abstract split and deliberate graph/table/diagram exposure, but **it does not give equal representation diversity to every skill**. The skill cards show the exact Question IDs, representation counts, context split, and the audit note for each skill. Use the 490-question reserve to supply transfer variants where the audit identifies a narrow or single-example skill.

### Important limits

- All 610 questions in the source export are tagged **Hard**. The selected 120 cannot represent the official test's full difficulty mix.
- The 52.5% / 47.5% contextual/abstract ratio is measured on the selected 120 only. It has **not** been established as the ratio of the entire 610-question bank.
- Primary representation is a prompt-level classification; it does not imply that a question lacks supporting equations or verbal explanation.
- Classification confirms observable prompt form, not a complete proof that every mathematical micro-pattern in the source skill has been covered.

## Pattern audit and mastery method

Each of the 19 skill cards contains:
- recurring problem patterns associated with that source skill;
- prerequisite concepts and techniques to review;
- the mathematical invariant that should remain true when a question changes;
- a transfer check that changes numbers, wording, context, or representation.

The selection process first enforces domain, skill, and response-format quotas. A text-similarity pass is used only as a redundancy screen; a manual pattern check is also needed because two questions in different response formats can still test the same mathematical structure. An additional manual review found two cross-format overlaps: two no-solution parameter questions in linear systems, and two tangent-segment quadrilateral questions in circles. They were replaced with a graph-to-system interpretation question and an arc-length question, respectively. This reduces obvious repetition but does not prove that every micro-pattern is covered. Text similarity is only a screening signal; equations, symbols, tables, graphs, and diagrams must still be reviewed in the source PDF.

A skill should be marked **Mastered** only after all three conditions are met:
1. solve its selected examples without relying on a worked rationale;
2. explain the invariant mathematical structure, rather than only naming a procedure;
3. solve a fresh reserve question after changing at least one number, context, or representation.

Use the reserve questions to test transfer or repair a weak pattern. The 490 unselected questions are optional targeted practice, not a second mandatory workload.

## Features

- Interactive A–D selection and numeric grid-in answer entry.
- Automatic checking, fraction/decimal equivalence, browser-local progress, accuracy, bookmarks, domain/skill filters, random questions, and navigation.
- Question rendering clipped before the source answer/rationale section.
- Three-day selected set, full bank, and reserve study-set switching.
- Per-day tabs with domain mix and completion counts.
- Daily focus, execution tasks, and review guidance.
- 19 pattern cards with materials, invariants, transfer checks, and locally saved mastery status.
- Domain-specific error checklist with source PDF page references.
- Curated Indonesian explanations and Desmos-only guides for the first six Question IDs. For other IDs, the app copies a source-specific prompt containing the Question ID and PDF page to prepare an Indonesian rationale paraphrase and Desmos walkthrough.

## Project files

- `index.html`, `app.js`, `styles.css` — web app
- `scripts/build_bank.py` — creates a metadata-only manifest from the local PDF
- `data/questions.json` — generated locally and ignored by Git
- `data/study-plan.json` — committed 3-day selection, 120 question-level context/representation classifications, skill-level audit summaries, and Question IDs
- `data/desmos-solutions.json` — curated guides keyed by Question ID

The manifest contains IDs, page numbers, domain/skill metadata, crop boundaries, and answer keys. The study plan stores Question IDs and selection metadata only; it does not contain question wording or page images. The source PDF is selected in the browser and remains local. **Do not commit the source PDF or page-image copies to this repository.**

## Official references

- College Board, [The Math Section: Overview](https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview)
- College Board, [Digital SAT Suite Assessment Framework](https://satsuite.collegeboard.org/media/pdf/assessment-framework-for-digital-sat-suite.pdf)

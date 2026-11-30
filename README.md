# SAT Math — Interactive Local Practice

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

4. Open `http://localhost:8000` and select the same PDF using **Load question PDF**.

The app uses PDF.js from a CDN to render the chosen page in the browser. An internet connection is required for PDF.js and fonts. The PDF itself is not uploaded by this app.

## Source-bank audit

The supplied export contains 642 pages and 610 unique Question IDs: 387 multiple-choice questions and 223 grid-in questions. All 610 are tagged Hard in the export. Domain counts: Algebra 147, Advanced Math 198, Problem-Solving and Data Analysis 113, Geometry and Trigonometry 152.

## Features

- Interactive A–D selection and numeric grid-in answer entry.
- Automatic checking, fraction/decimal equivalence, browser-local progress, accuracy, bookmarks, domain/skill filters, random questions and navigation.
- Question rendering clipped before the source answer/rationale section.
- A 5-day representative sprint: 375 selected questions (75/day), with the remaining 235 available as a reserve set.
- Day tabs, full-bank/reserve switching, and progress tracking across the curated set.
- Curated Indonesian explanations and Desmos-only guides for the first six Question IDs.
- For other IDs, the app copies a source-specific prompt containing the exact Question ID and PDF page to prepare the Indonesian rationale paraphrase and Desmos walkthrough.

## Project files

- `index.html`, `app.js`, `styles.css` — web app
- `scripts/build_bank.py` — creates a metadata-only manifest from the local PDF
- `data/questions.json` — generated locally and ignored by Git
- `data/study-plan.json` — committed metadata-only five-day selection (Question IDs, days, and coverage summaries)
- `data/desmos-solutions.json` — curated guides keyed by Question ID

The manifest contains IDs, page numbers, domain/skill metadata, crop boundaries and answer keys. The study plan stores Question IDs and selection metadata only; it does not contain question wording or page images. The source PDF is selected in the browser and remains local. Do not commit the source PDF or page-image copies to this repository.

## Five-day sprint

The curated set contains 375 of the 610 source questions, scheduled as 75 per day from November 30 through December 4, 2026. It covers all 19 source skills and uses the SAT's approximate 35% / 35% / 15% / 15% domain balance. The selection also targets a roughly 75% multiple-choice / 25% student-produced-response mix. Use the **Study set** selector to switch between the curated sprint, the full bank, and the 235-question reserve. Select a day from the sprint tabs to focus the daily set. Each day mixes all four domains; the daily tabs show the exact counts.

The source audit detected 39 candidate repeated-stem families involving 107 questions at a text-cosine similarity threshold of 0.95 within the same domain and skill. Selection uses TF-IDF marginal novelty, represents all 19 source skills, and prefers no more than two examples per family and response format where alternatives exist. Family members are spread across days to reduce same-day repetition. This is a text-based signal only: equations, symbols, labels, tables, and diagrams may be embedded as visual content, so similar wording is not proof of identical mathematics.

The question-bank export marks all 610 questions as Hard. The app does not infer easier or harder levels beyond that source tag. The curated set aims for transferable coverage, not a guarantee that every unselected variant will be effortless. Use the 235-question reserve to repair weak skills or practise unfamiliar twists; the existing **Incorrect only** mode filters your recorded mistakes.

The sprint dashboard also includes a rationale-based error checklist for each domain: algebraic sign/distribution and line/system interpretation; nonlinear-equation transformations and root conditions; percentages, conditional-probability denominators, statistical interpretation, and units; and geometric scale factors, circle parameters, and triangle relationships. The page references in that checklist point to illustrative examples in the supplied source export.

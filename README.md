# SAT Math — 298-Question, 3-Day Expanded Practice Sprint

A local browser-based practice app for the supplied 610-question SAT Math PDF. The expanded plan schedules **298 questions across three days: 100 + 100 + 98**, leaving **312 source questions** for unseen transfer checks.

## Run locally

1. Install the dependency:

   ```bash
   python3 -m pip install -r requirements.txt
   ```

2. Build the metadata-only manifest from the local PDF:

   ```bash
   python3 scripts/build_bank.py "/path/to/questionbank-export-2026-11-19.pdf"
   ```

3. Start the local server:

   ```bash
   python3 -m http.server 8000
   ```

4. Open `http://localhost:8000`, then load the same source PDF using **Load question PDF**.

The app does not upload the PDF. The PDF is rendered locally in the browser; the question manifest contains Question IDs, page locations, domains, skills, formats, and answer keys.

## Source-bank audit

The supplied export has **642 pages and 610 unique Question IDs**.

| Source domain | Questions |
|---|---:|
| Algebra | 147 |
| Advanced Math | 198 |
| Problem-Solving and Data Analysis | 113 |
| Geometry and Trigonometry | 152 |
| **Total** | **610** |

The source has **386 MCQ** and **224 student-produced-response (SPR / grid-in)** items. All 610 questions are labelled **Hard** in the export, so the bank does not model the official SAT difficulty distribution.

## Why 298 questions?

The custom pattern audit identified **89 rule-assisted source micro-pattern families**. Let (n_i) be the number of source questions assigned to family (i). A cap of four examples per family gives:

[
N = \sum_{i=1}^{89}\min(4,n_i)=298
]

The source family-size distribution is: 8 families with one question, 12 with two, 10 with three, and 59 with at least four. This is a **capacity target** derived from the family counts, not an absolute guarantee of mastery.

### Three-day schedule · December 2–4, 2026

| Day | Questions | Focus | How the set is arranged |
|---|---:|---|---|
| **Day 1 · Dec 2** | **100** | Core structure | 89 first representatives, one for each tagged family, plus 11 reinforcement examples |
| **Day 2 · Dec 3** | **100** | Reinforcement and representation | Remaining 20 examples from the original tagged set plus 80 additional skill-stratified questions |
| **Day 3 · Dec 4** | **98** | Mixed transfer | Final 98 additional skill-stratified questions and error analysis |
| **Total** | **298** | | |

Daily domain and response-format counts are calculated from the 610-question manifest at app startup. The schedule keeps the full original 120-question audited set inside the 298-question sprint.

## Important mapping limitation

The repository stores an ID-to-micro-pattern audit for the original **120 reviewed questions**. It stores aggregate source counts for all 89 families, but it does **not** store the exact micro-pattern assignment for every one of the 610 source Question IDs.

For that reason, the app preserves all 120 audited questions and adds **178 questions selected evenly by PDF page within the same source skill groups**, with MCQ/SPR sampling stratified by the source skill's format mix. Those 178 additions are real source questions and are included in the 298-question schedule, but they are **not individually verified as the second, third, or fourth question of a specific micro-pattern family**.

Therefore:
- The 89 family labels are all represented by at least one tagged question on Day 1.
- The 298-question total matches the cap-four family-capacity calculation.
- The expanded 178-item addition improves depth within the 19 source skill groups, but cannot be described as an exact four-question-per-family assignment.
- The family-coverage table reports the original micro-pattern-tagged 120-question audit; it is deliberately labelled separately from the 298-question expanded plan.

The 89 labels are custom rule-assisted groupings from prompts/rationales, not official College Board taxonomy. Use fresh reserve questions to verify transfer. Do not assume that completing the sprint makes all 312 reserve questions automatic.

## Study protocol

For each question:

1. Before calculating, write what is being asked and identify the mathematical relationship.
2. Solve independently before reading the rationale.
3. Explain why the equation, function, ratio, root condition, probability relation, or geometric theorem applies.
4. Record the exact error type: pattern/concept, representation reading, model setup, algebraic manipulation, arithmetic, or time management.
5. For each weak skill, solve a fresh reserve item with changed wording, values, context, or representation.

The goal is transfer: recognizing the mathematical structure of a new question, not memorizing the steps of one example.

## App features

- Expanded three-day sprint with daily totals of 100, 100, and 98.
- Dynamic domain and MCQ/SPR counts computed from the source manifest.
- Original 120-question micro-pattern audit retained, with all 89 custom families represented.
- 178 additional skill-stratified questions and 312-question reserve set.
- Per-skill topic cards, micro-pattern labels for the audited set, and family-size coverage table.
- PDF page rendering clipped before the answer/rationale section.
- Multiple-choice selection, SPR numeric entry, automatic answer checking, bookmarks, and local progress tracking.
- Domain/skill filters, Question ID search, Desmos link, and source-specific explanation prompt.

## Project data files

- `index.html`, `app.js`, `styles.css` — browser app.
- `scripts/build_bank.py` — builds `data/questions.json` from the user's local PDF.
- `data/questions.json` — generated locally and ignored by Git.
- `data/sprint-core.json.gz`, `data/sprint-patterns.json.gz`, `data/sprint-audit.json.gz` — source counts, original tagged set, family groupings, and audit details.
- `data/desmos-solutions.json` — curated Desmos guides.

Do not commit the original source PDF or page-image copies to the repository.

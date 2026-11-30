# Design: Add Portugal as a tax region

Status: Designed — ready for /build
Requirements: `requirements.md` (REQ-1..5, AC-1..5)

## Impact analysis
No `docs/wip/analysis-*.md` report exists for this change (the files there are reviews of other
tickets). No shared-interface change detected — skipping analysis: the change is purely additive
(one new accepted value in the `RATES` table). No existing region, function signature or result
shape changes. The consumer check in `requirements.md` found `calculateInvoice` as the only caller
of `taxFor`; it needs no change. Related open-story and board checks skipped (no board access in
this unattended session). No `docs/architecture/` documents exist; single library, no service
boundaries involved. Same shape as the Spain design.

## Decisions

### 1. Where the rate lives
Options: (a) add `PT: 23` to `RATES` in `src/tax.js`; (b) a separate config or data file.
Chosen: (a). Same pattern as the other regions, no new structure. Reversible; no ADR.

### 2. Calculation and error path
No change. `taxFor` computes `roundCents((netCents * 23) / 100)`; 10000 gives exactly 2300, so
`totalCents` is 12300. Unknown regions still throw `Unknown tax region: <code>`. Matching stays
exact and case-sensitive, so `pt` is refused as today. Rounding is untouched.

### 3. Test placement
Options: (a) new file `test/portugal.test.js`; (b) append PT tests to `test/tax.test.js`, which
already holds the per-region tax tests.
Chosen: (b), append only. Existing tests are not edited, so "existing tests pass unchanged" holds.
Not irreversible; no ADR.

### 4. Documentation
Add a `| PT | 23% |` row to the Tax table in `docs/domain/pricing-rules.md` after ES. The ticket's
acceptance criteria name this change. No other edit to that document.

## Build tasks
1. `src/tax.js`: `RATES = { IN: 18, UK: 20, US: 0, DE: 19, ES: 21, PT: 23 }`.
2. `docs/domain/pricing-rules.md`: add the PT row after ES.
3. `test/tax.test.js` (append):
   - `taxFor(10000, 'PT')` is 2300 (AC-1).
   - `calculateInvoice` with one line totalling 10000 and region `PT` gives `taxCents` 2300 and `totalCents` 12300 (AC-2).
   - `FR` still throws `Unknown tax region: FR` (AC-3).
   - A separate test: lowercase `pt` is refused, `taxFor(10000, 'pt')` throws `Unknown tax region: pt` (AC-3).
   - Existing tests stay as they are (AC-5).

## Open questions
None.

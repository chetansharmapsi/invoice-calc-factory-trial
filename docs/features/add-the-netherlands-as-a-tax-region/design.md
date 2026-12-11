# Design: Add the Netherlands as a tax region

Status: Designed — ready for /build
Requirements: `requirements.md` (REQ-1..6, AC-1..6)

## Impact analysis
No `docs/wip/analysis-*.md` report exists. No shared-interface change detected — skipping analysis:
the change is purely additive (one new accepted value in the `RATES` table). No existing region,
function signature or result shape changes. The consumer check in `requirements.md` found
`calculateInvoice` as the only caller of `taxFor`/`taxRateFor`; it needs no change.
Related open-story and board checks skipped (no board access in this unattended session).
No `docs/architecture/` documents exist; single library, no service boundaries involved.
Same shape as `docs/features/add-spain-as-a-tax-region/`.

## Decisions

### 1. Where the rate lives
Options: (a) add `NL: 21` to `RATES` in `src/tax.js`; (b) a separate config or data file.
Chosen: (a). Same pattern as the other regions, no new structure. Reversible; no ADR.

### 2. Calculation and error path
No change. `taxFor` computes `roundCents((netCents * 21) / 100)`. For the ticket example,
9998 × 21 / 100 = 2099.58, which `roundCents` rounds half up to 2100, so `totalCents` is 12098.
`taxRatePercent` comes from `taxRateFor`, so it is 21. Matching stays exact and case-sensitive
(`hasOwnProperty`), so `nl` and ` NL ` are refused with `Unknown tax region: <code>` as today.
Rounding, discounts and result shape are untouched.

### 3. Test placement
Options: (a) new file `test/netherlands.test.js`; (b) append NL tests to `test/tax.test.js`,
which already holds the per-region tax tests.
Chosen: (b), append only; existing tests are not edited, so "existing tests pass unchanged" holds.
Reversible; no ADR.

### 4. Documentation
Add `| NL | 21% |` after the ES row in the Tax table of `docs/domain/pricing-rules.md`. The ticket
names this change and the rate is agreed with the billing team. No other edit to that document.

## Build tasks
1. `src/tax.js`: `RATES = { IN: 18, UK: 20, US: 0, DE: 19, ES: 21, NL: 21 }`.
2. `docs/domain/pricing-rules.md`: add the NL row after ES.
3. `test/tax.test.js` (append only):
   - `taxRateFor('NL')` is 21 (AC-1, AC-3).
   - `calculateInvoice` with one line of quantity 2 × 4999 and region `NL` gives subtotal 9998, discount 0, tax 2100, total 12098, `taxRatePercent` 21 (AC-2, AC-3).
   - `nl` and ` NL ` each throw `Unknown tax region: <code>` (AC-4).
   - Existing tests and the IN/UK/US/DE/ES rates stay unchanged (AC-6).

## Open questions
None.

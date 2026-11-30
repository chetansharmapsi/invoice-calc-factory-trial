# Design: Show the tax rate used on the invoice result

Status: Designed — ready for /build
Requirements: `requirements.md` (REQ-1..7, AC-1..6)

## Impact analysis
No `docs/wip/analysis-*.md` report is relevant. The change is purely additive: one new field on the
`calculateInvoice` result. No existing field is renamed, removed or changed, so no shared-interface
break. No shared interface changes detected — skipping analysis. The consumer check in
`requirements.md` found no reader of `taxRatePercent` and `taxFor` as the only reader of `RATES`.
Related open-story and board checks skipped (no board access in this unattended session).
No `docs/architecture/` documents exist; single library, no service boundaries. No decision here
is irreversible, so no ADR.

## Decisions

### 1. How the rate is exposed from `src/tax.js`
Options:
- (a) Export a new `taxRateFor(region)` that holds the lookup and the unknown-region check;
  `taxFor` calls it. `calculateInvoice` calls it too.
- (b) Make `calculateInvoice` read `RATES[invoice.region]` directly (`RATES` is already exported).
- (c) Change `taxFor` to return `{ taxCents, ratePercent }`.

Chosen: (a). One lookup and one error path, so the reported rate and the charged rate come from the
same table (REQ-5) and the error text stays `Unknown tax region: <code>` (REQ-6). (b) would
duplicate the unknown-region check and risk reporting `undefined`. (c) changes the return type of
`taxFor`, which existing tests call and compare to a number, so it would break them.

### 2. Control flow in `calculateInvoice`
Line validation and the subtotal/discount steps run as today, so errors for bad lines still come
first. Then `taxRatePercent = taxRateFor(region)` (throws for unknown regions, before any result
exists), `taxCents = taxFor(netCents, region)` as today, and the return gains
`taxRatePercent`. The order of calculation and `roundCents` are untouched. The rate is returned as
the table's number, not rounded or formatted.

```mermaid
flowchart LR
  A[calculateInvoice] --> B[lines, subtotal, discount]
  B --> C[taxRateFor region]
  C -->|unknown| E[throw Unknown tax region]
  C --> D[taxFor net, region -> taxRateFor]
  D --> R[result + taxRatePercent]
```

### 3. Test placement
Append to `test/tax.test.js` (per-region tax tests live there). Existing tests are not edited, so
AC-6 holds.

### 4. Documentation
JSDoc return type of `calculateInvoice` gains `taxRatePercent: number`. No change to
`docs/domain/pricing-rules.md` (rates unchanged).

## Failure modes
- Unknown region: `taxRateFor` throws before the result is built; no partial result.
- Rate and tax cannot diverge: both read `RATES` through `taxRateFor`.

## Build tasks
1. `src/tax.js`: add and export `taxRateFor(region)` (unknown-region check moves into it);
   `taxFor` becomes `roundCents((netCents * taxRateFor(region)) / 100)`.
2. `src/index.js`: import `taxRateFor`; add `taxRatePercent` to the returned object; update JSDoc.
3. `test/tax.test.js` (append):
   - IN gives 18 and `typeof` number; US gives 0 (strictly equal) (AC-1, AC-2).
   - UK, DE, ES give 20, 19, 21 (AC-3).
   - `FR` still throws `Unknown tax region: FR` from `calculateInvoice` (AC-4).
   - IN, one line of 10000: subtotal 10000, discount 0, tax 1800, total 11800, `lines` unchanged,
     and the keys are exactly the old five plus `taxRatePercent` (AC-5).
   - `taxRateFor('FR')` throws the same message.

## Open questions
None.

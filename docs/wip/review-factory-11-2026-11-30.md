## Review: Show the tax rate used on the invoice result
Date: 2026-11-30
Related issue: #11

## Summary
Approve. `taxRatePercent` is added via a new `taxRateFor` in `src/tax.js`; `taxFor` reuses it, so the unknown-region error and rounding are unchanged. Existing tests are untouched (additions only); all 25 tests pass.

## Findings
### Blocking
None.
### Non-blocking
- test/tax.test.js: new `require`/helper sit mid-file; cosmetic.

## Requirements coverage
- [x] New number field `taxRatePercent` (IN 18, US 0), existing fields unchanged, unknown region refused identically, no rate/rounding changes.

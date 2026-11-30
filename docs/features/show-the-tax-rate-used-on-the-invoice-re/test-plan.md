## Summary
Tests that `calculateInvoice` returns a new numeric field `taxRatePercent` equal to the rate used for the invoice's region, that unknown regions are still refused, and that the existing result fields and existing tests are unchanged. Wrong rates would mislead support agents answering customers.

## Scope
In scope: `taxRatePercent` for all known regions (IN, US, UK, DE, ES), the unknown-region error, unchanged existing fields, existing tests passing unchanged.
Out of scope: changes to rates, rounding, text output (`formatInvoiceSummary`).

## Test cases

### Happy path
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-01 | IN rate | `calculateInvoice` region IN, one 10000-cent line | `taxRatePercent === 18`, `typeof` is number | Yes (`test/tax.test.js`: "result reports taxRatePercent for IN and US") |
| TC-02 | US rate | Same, region US | `taxRatePercent === 0` | Yes (same test) |
| TC-03 | Other regions | Region UK, DE, ES | 20, 19, 21 | Yes ("... for UK, DE, ES") |
| TC-04 | Existing fields unchanged | IN, one 10000-cent line | subtotal 10000, discount 0, tax 1800, total 11800, lines unchanged; keys are exactly the old five plus `taxRatePercent` | Yes ("existing result fields are unchanged") |

### Edge cases
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-10 | Zero rate is a number, not missing | US result | `taxRatePercent` is `0`, key present | Yes (TC-02 and TC-04 key list) |
| TC-11 | Rate matches rate charged | Existing tax tests per region (IN 1800, ES 2100, etc.) | `taxCents` unchanged; both rate and tax come from `RATES` via `taxRateFor` | Yes (existing tests in `test/tax.test.js`) |

### Failure / error paths
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-20 | Unknown region | `calculateInvoice` region FR | Throws `Unknown tax region: FR`, no result | Yes ("unknown region is still refused") |
| TC-21 | `taxRateFor` unknown region | `taxRateFor('FR')` | Throws same message | Yes (same test) |
| TC-22 | Lowercase region | `taxFor(10000,'es')` | Still refused | Yes (existing test) |

## Acceptance criteria coverage
| Criterion | TC ID | Status |
|-----------|-------|--------|
| AC-1: IN returns 18, a number | TC-01 | Covered, passing |
| AC-2: US returns 0 | TC-02 | Covered, passing |
| AC-3: UK, DE, ES return 20, 19, 21 | TC-03 | Covered, passing |
| AC-4: FR throws `Unknown tax region: FR` | TC-20 | Covered, passing |
| AC-5: existing fields and values unchanged, only new key is `taxRatePercent` | TC-04 | Covered, passing |
| AC-6: existing tests pass unchanged | TC-11, TC-22, full suite | Covered: the feature commit only adds lines to `test/tax.test.js` (31 insertions, 0 deletions); full suite 25 pass, 0 fail |

## Manual test checklist
None needed: library with no UI; all behaviour is automated.

## Known risks
- If a region is added to `RATES` later, the new test only covers the five current regions; the shared `taxRateFor` source keeps reported and charged rates aligned.

## Sign-off
- [x] All acceptance criteria covered
- [x] Edge cases documented
- [x] Manual checklist reviewed (none)
- QA: orbit-factory (automated) — 2026-11-30

## Run result
`npm test`: 25 tests, 25 pass, 0 fail.

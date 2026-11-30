## Summary
Tests `formatInvoiceSummary(result)`, the new function that turns a `calculateInvoice` result into a text summary (subtotal, optional discount, tax, total). It exists so every billing tool shows the same lines in the same order. Requirements: `requirements.md`.

## Scope
In scope: output lines and order, discount line rules, amount formatting via `formatCents`, error on non-invoices, export from `src/index.js`, existing tests unchanged.
Out of scope: calculation, tax, discounts, rounding, `formatCents` itself, currency symbols, locales, line items, printing/HTML/PDF.

## Test cases

### Happy path
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-01 | No discount (AC-1) | Call with 10000/0/1800/11800 | `Subtotal: 100.00\nTax: 18.00\nTotal: 118.00`, no trailing newline | Yes (`no discount: three lines`) |
| TC-02 | Discount (AC-2) | Call with 200000/20000/32400/212400 | 4 lines; line 2 is `Discount: -200.00`; no trailing newline | Yes (`discount line comes second`) |
| TC-03 | Export (AC-4) | Read `formatInvoiceSummary` from `src/index.js` | Is a function | Yes (`exported from index`) |
| TC-04 | End to end | `calculateInvoice` (DE, 200000) then summarise | Discount line uses `formatCents(discountCents)`; last line uses `formatCents(totalCents)` | Yes (`end to end with a discounted invoice`) |

### Edge cases
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-10 | `discountCents` is 0 | See TC-01 | No discount line | Yes (TC-01) |
| TC-11 | Existing suite unchanged (AC-5) | `npm test`; check no existing test file modified | All pass; `git diff main` touches only `test/summary.test.js` in `test/` | Yes |

### Failure / error paths
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-20 | `undefined`, `{}` (AC-3) | Call with each | Throws `Not a calculated invoice` | Yes (`throws on non-invoices`) |
| TC-21 | `null`, string field, 1.5, NaN | Call with each | Throws `Not a calculated invoice` | Yes (same test) |

## Acceptance criteria coverage
| Criterion | TC ID | Status |
|-----------|-------|--------|
| AC-1 | TC-01 | Covered |
| AC-2 | TC-02 | Covered |
| AC-3 | TC-20 | Covered |
| AC-4 | TC-03 | Covered |
| AC-5 | TC-11 | Covered |

## Manual test checklist
None. Library only, no UI.

## Known risks
- Negative or `Infinity` cents: `Infinity` is rejected (not an integer); negative integers are accepted and formatted by `formatCents`. Requirements do not say otherwise.
- Not tested: a negative `discountCents` (treated as no discount line). Not specified by the requirements.

## Run result
`npm test`: 26 tests, 26 pass, 0 fail (includes the 5 summary tests).

## Sign-off
- [x] All acceptance criteria covered
- [x] Edge cases documented
- [x] Manual checklist reviewed (none needed)
- QA: factory test stage — 2026-11-30

## Summary
Tests for `dueDate(invoiceDate, termsDays)` in `src/due-date.js` (ticket #28): one shared way to work out an invoice's pay-by date. All cases are automated in `test/due-date.test.js` (node:test). Executed 2026-12-11: full suite `npm test` 40/40 pass; due-date file 10/10 pass, also re-run manually under `TZ=Pacific/Kiritimati` and `TZ=America/Los_Angeles`.

## Scope
In: all REQ-1..REQ-10 behaviour, error messages, check order, TZ independence, "no existing file changed".
Out: public holidays, `calculateInvoice`/summary integration, late fees, export from `src/index.js`.

## Test cases

### Happy path
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-01 | Leap-year month end | `dueDate("2028-02-20", 10)` | `"2028-03-01"` | Yes |
| TC-02 | Year end / month end | `("2026-12-25",10)`, `("2026-01-31",30)` | `"2027-01-04"`, `"2026-03-02"` | Yes |
| TC-03 | Zero terms | `("2026-03-10", 0)` | `"2026-03-10"` | Yes |
| TC-04 | Default terms | `("2026-03-10")` and with `undefined` | `"2026-04-09"` | Yes |
| TC-05 | Weekend kept | `("2026-03-10",4)`, `(…,5)` | `"2026-03-14"`, `"2026-03-15"` | Yes |

### Edge cases
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-10 | Maximum terms accepted | `("2026-03-10",365)` | `"2027-03-10"` | Yes |
| TC-11 | Leap day + 365 | `("2028-02-29",365)` | `"2029-02-28"` | Yes |
| TC-12 | Result after year 9999 | `("9999-12-31",1)` | throws `Due date out of range` | Yes |
| TC-13 | No time-zone dependence | Run in child processes with TZ Auckland, Los Angeles, UTC | identical output | Yes |

### Failure / error paths
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-20 | Bad invoice dates | `"2026-02-30"`, `"10/03/2026"`, `""`, `20260310`, `"2026-13-01"`, `"2026-00-10"`, `null`, `undefined` | `Invalid invoice date: <value>` | Yes |
| TC-21 | Bad terms | `-1`, `1.5`, `"30"`, `NaN`, `null`, `Infinity` | `Invalid payment terms: <value>` | Yes |
| TC-22 | Terms above maximum | `("2026-03-10",366)` | `Invalid payment terms: 366` | Yes |
| TC-23 | Both inputs bad | `("bad", -1)` | invoice date error first | Yes |

## Acceptance criteria coverage
| Criterion | TC ID | Status |
|-----------|-------|--------|
| AC-1 | TC-01 | Covered |
| AC-2 | TC-02 | Covered |
| AC-3 | TC-03 | Covered |
| AC-4 | TC-04 | Covered |
| AC-5 | TC-20 | Covered |
| AC-6 | TC-21 | Covered |
| AC-7 | TC-05 | Covered |
| AC-10 | TC-10, TC-22 | Covered |
| AC-8 | TC-13 | Covered |
| AC-9 | — | Verified by `git diff main --stat`: only new files added (`src/due-date.js`, test, domain doc, feature docs); no existing `src/` file or `pricing-rules.md` changed |

## Manual test checklist
- [x] `git diff main --stat` shows no edits to existing files (done 2026-12-11)
- [x] `docs/domain/payment-terms.md` states the rule and matches the code (read 2026-12-11)

## Known risks
- The TZ test uses three zones only; DST edge cases are avoided by UTC-only arithmetic.
- Years below 1000 are formatted with padding but not tested.

## Sign-off
- [x] All acceptance criteria covered
- [x] Edge cases documented
- [x] Manual checklist reviewed
- QA: Claude (factory test stage) — 2026-12-11

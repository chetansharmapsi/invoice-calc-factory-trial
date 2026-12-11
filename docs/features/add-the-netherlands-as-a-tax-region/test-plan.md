## Summary
Region `NL` becomes a valid tax region at 21%. This plan checks that Dutch invoices are calculated correctly (tax on the amount after discounts, rounded half up), that `taxRatePercent` reports 21, that malformed codes (`"nl"`, `" NL "`) are still refused, that the domain document lists the new row, and that existing regions are unchanged. A wrong number here goes to a customer, and a silent zero tax is worse than a refusal.

## Scope
In scope: `NL` rate in `src/tax.js`, `calculateInvoice` results for `NL`, refusal of malformed codes, the one new row in `docs/domain/pricing-rules.md`, regression of IN/UK/US/DE/ES.
Out of scope: reduced or zero rates, other new regions, discount changes, case-insensitive or trimmed region codes.

## Test cases

### Happy path
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-01 | NL rate is 21 | `taxRateFor('NL')` | 21 (`test/tax.test.js` "NL is accepted at 21%") | Yes |
| TC-02 | Ticket example | `calculateInvoice` region `NL`, 1 line 2 × 4999 | subtotal 9998, discount 0, tax 2100, total 12098, no throw | Yes |
| TC-03 | Rate reported | Result of TC-02 | `taxRatePercent` is 21 | Yes |
| TC-04 | Domain doc row | Read Tax table in `docs/domain/pricing-rules.md`; diff of the commit | Exactly one added line, `\| NL \| 21% \|`, no other change | No (checked by diff) |

### Edge cases
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-10 | Existing regions keep rates | Existing tests for IN, UK, US, DE, ES (`taxFor`, `taxRatePercent`) | Pass unchanged | Yes |
| TC-11 | Result shape unchanged | Existing shape test (`Object.keys` of the result) | Same keys as before | Yes |
| TC-12 | Half-up rounding at NL rate | Net 5 cents, region NL (1.05 → 1) and the 9998 case (2099.58 → 2100) | Rounded via `roundCents` | Partly (2100 case automated; 5-cent case checked ad hoc) |

### Failure / error paths
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-20 | Lowercase code | `taxFor(10000,'nl')` and `calculateInvoice` with `nl` | Throws `Unknown tax region: nl` | Yes (`taxFor`); `calculateInvoice` checked ad hoc |
| TC-21 | Padded code | Same with `" NL "` | Throws `Unknown tax region:  NL ` | Yes (`taxFor`); `calculateInvoice` checked ad hoc |

## Acceptance criteria coverage
| Criterion | TC ID | Status |
|-----------|-------|--------|
| AC-1: `NL` does not throw | TC-01, TC-02 | Covered |
| AC-2: 2 × 4999 gives 9998 / 0 / 2100 / 12098 | TC-02 | Covered |
| AC-3: `taxRatePercent` 21 | TC-03 | Covered |
| AC-4: `"nl"`, `" NL "` throw Unknown tax region | TC-20, TC-21 | Covered |
| AC-5: exactly one new row in Tax table | TC-04 | Covered (diff review) |
| AC-6: existing tests pass, other rates unchanged | TC-10, TC-11 | Covered |

## Manual test checklist
- [x] Review the diff of `docs/domain/pricing-rules.md`: one added row `| NL | 21% |`.
- [x] Ad hoc `calculateInvoice` call with `nl` and `" NL "` throws; NL 5-cent line gives tax 1.

## Known risks
- AC-4 is automated at `taxFor` level, not through `calculateInvoice`; both share `taxRateFor`, and the ad hoc check confirmed the same error.
- The 21% rate is taken from the ticket (agreed with the billing team); tests cannot verify it independently.

## Sign-off
- [x] All acceptance criteria covered
- [x] Edge cases documented
- [x] Manual checklist reviewed
- QA: automated factory test stage — 2026-12-11. `npm test`: 33 pass, 0 fail.

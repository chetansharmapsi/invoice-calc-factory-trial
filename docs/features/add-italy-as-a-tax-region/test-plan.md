## Summary
Italy (`IT`, 22%) is added to the tax table. This plan verifies that `IT` is accepted and taxed correctly, that unknown regions are still refused exactly as before, that the business rules document lists Italy, and that existing behaviour is unchanged. Wrong tax would put wrong numbers on customer invoices.

## Scope
In scope: `taxFor` and `calculateInvoice` for `IT`; refusal of unknown regions; the Tax table in `docs/domain/pricing-rules.md`; regression of existing tests.
Out of scope: any other country; rounding changes; case-insensitive region codes; the bulk-discount feature.

## Test cases

### Happy path
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-01 | IT accepted at 22% | `taxFor(10000, 'IT')` | 2200 (`test/tax.test.js`: "IT is accepted at 22%") | Yes |
| TC-02 | Invoice 10000 cents, IT | `calculateInvoice({region:'IT', lines:[1 x 10000]})` | `taxCents` 2200, `totalCents` 12200, no throw (`test/tax.test.js`: "invoice of 10000 cents for IT...") | Yes |
| TC-03 | Rules document lists Italy | Read the Tax table in `docs/domain/pricing-rules.md` | Row `IT` / 22% present | No (checked by reading the file) |

### Edge cases
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-10 | Other regions unchanged | Run existing tax and invoice tests | IN, UK, US, DE, ES results identical | Yes |
| TC-11 | Lowercase `it` | `taxFor(10000, 'it')` | Throws `Unknown tax region: it` | Yes |

### Failure / error paths
| ID | Scenario | Steps | Expected result | Automated? |
|----|----------|-------|-----------------|------------|
| TC-20 | Unlisted region `FR` | `taxFor(10000, 'FR')` | Throws `Unknown tax region: FR`, never zero tax | Yes |

## Acceptance criteria coverage
| Criterion | TC ID | Status |
|-----------|-------|--------|
| AC-1: `IT` accepted, no throw | TC-01, TC-02 | Covered |
| AC-2: 10000 cents gives tax 2200, total 12200 | TC-02 | Covered |
| AC-3: unlisted region still refused | TC-20, TC-11 | Covered |
| AC-4: rules document lists IT at 22% | TC-03 | Covered |
| AC-5: existing tests pass unchanged | TC-10 | Covered |

## Manual test checklist
- [x] Confirm the `IT` / 22% row is in `docs/domain/pricing-rules.md`.

## Known risks
- The 22% rate rests on the ticket; the billing team owns the rule.
- The rules document and `RATES` are edited separately, so they can drift apart. No automated check compares them.

## Sign-off
- [x] All acceptance criteria covered
- [x] Edge cases documented
- [x] Manual checklist reviewed
- Automated run: `npm test` — 24 tests, 24 pass, 0 fail
- QA: factory test stage — 2026-11-30

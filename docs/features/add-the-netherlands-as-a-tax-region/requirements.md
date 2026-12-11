Status: Groomed — ready for /design

## Epic
Standalone.

## Purpose
The company starts selling to customers in the Netherlands next quarter, but the library refuses region `NL` with "Unknown tax region", so those customers cannot be invoiced. This feature adds the Netherlands as a known tax region at 21%, so tool developers get correct invoices for Dutch customers without workarounds.

Basis: ticket #21 text; `docs/domain/pricing-rules.md` (Tax table has IN, UK, US, DE, ES; unknown regions must be refused); `CLAUDE.md` (the people affected by a wrong number are the invoiced customers).

Classification: small enhancement (one new row in an existing table, same shape as `docs/features/add-spain-as-a-tax-region/`). Capabilities and roadmap reads skipped: no specific reason to check. The board was not consulted (no board access in this unattended session).

## Scope
- Add region `NL` with a 21% rate to the rate table in `src/tax.js`.
- Add exactly one row `| NL | 21% |` to the Tax table in `docs/domain/pricing-rules.md` (named explicitly by the ticket).
- Add tests for `NL`: rate, the 9998-cent example through `calculateInvoice` (including `taxRatePercent` 21), and refusal of `"nl"` and `" NL "`.

What this does NOT include:
- Any other new region; the IN, UK, US, DE, ES rows are untouched.
- Reduced or zero rates for special goods.
- Any change to discounts (`src/lines.js` discount logic, `docs/features/bulk-discount/`).
- Any change to rounding (`roundCents` in `src/money.js`), to region-code matching, or to the shape returned by `calculateInvoice`.

## Scenarios in scope
1. A developer passes region `NL` and gets 21% tax on the amount after discounts, rounded half up; one line of 2 × 4999 gives subtotal 9998, discount 0, `taxCents` 2100, `totalCents` 12098.
2. The result for `NL` reports `taxRatePercent` 21.
3. A developer passes `"nl"` or `" NL "` (or any unlisted region) and the invoice is still refused as an unknown region.
4. The business rules document lists the Netherlands with its rate.
5. Existing regions keep their current rates and results.

Scenario confirmation: each scenario is stated in the ticket's "What we want", "Example" and "Documents" sections; no person was available in this unattended session, so they are taken as confirmed from the ticket text.

## Consumer check
- Signal: `RATES` / region table (the set of accepted region codes)
- Classification: Existing — the change alters which region codes `taxRateFor`/`taxFor` accept, so the check was run.
- Override: none
- Search terms: `region`, `Region`, `RATES`, `taxFor`, `taxRateFor`, `Unknown tax region`, `taxRatePercent`
- Repos searched: this repo only (single-repo project) · Not reachable: none
- Concept map: no concept map found
- Consumers found:
  - `calculateInvoice` in `src/index.js` (calls `taxRateFor` and `taxFor`; picks up `NL` automatically, including `taxRatePercent`) → In scope, Scenarios 1, 2
  - `docs/domain/pricing-rules.md` Tax table → In scope, Scenario 4
  - `src/summary.js`: no region or rate references found; takes values from the calculation result → nothing to change
- Test-only hits: 3 files (`test/invoice.test.js`, `test/tax.test.js`, `test/summary.test.js`)
- Map discrepancies: none

## User stories / use cases
- As a billing-tool developer, I want to pass `NL` for Dutch customers, so that their invoices are calculated instead of refused. (Scenario 1)
- As a billing-tool developer, I want `taxRatePercent` to be 21 for `NL`, so that tools show the rate used. (Scenario 2)
- As a billing-tool developer, I want `"nl"` and `" NL "` to keep being refused, so that a malformed code is never silently accepted. (Scenario 3)
- As a member of the billing team, I want the rules document to list the Netherlands at 21%, so that the document and code agree. (Scenario 4)
- As a developer of an existing tool, I want results for other regions to stay identical, so that nothing I already ship changes. (Scenario 5)

## Functional requirements
1. REQ-1 (Scenario 1): Region code `NL` is accepted with a tax rate of 21%.
2. REQ-2 (Scenario 1): Tax for `NL` is computed on the amount after discounts and rounded half up via `roundCents`, like every other region.
3. REQ-3 (Scenario 2): `taxRatePercent` in the `calculateInvoice` result is `21` for `NL`.
4. REQ-4 (Scenario 3): Region codes are matched exactly as today; `"nl"`, `" NL "` and any other unlisted region are refused with the existing `Unknown tax region: <code>` error, never zero tax.
5. REQ-5 (Scenario 4): `docs/domain/pricing-rules.md` Tax table gains exactly one row, `| NL | 21% |`, and no other change.
6. REQ-6 (Scenario 5): Rates and results for IN, UK, US, DE, ES and the shape of the `calculateInvoice` result are unchanged.

## Non-functional requirements
- Money stays integer cents; no floating point or strings inside the library.
- Backwards compatible: no breaking change to the public API.
- No new dependencies.

## Context
- Board not consulted: no board access in this session; the board was not read.
- The 21% rate is stated in the ticket as agreed with the billing team; the domain document change is the one the ticket names explicitly.
- Rounding check from the ticket: 9998 × 21% = 2099.58, rounded half up to 2100.

## Out of scope
- Reduced or zero rates for special goods.
- Any other new region.
- Any change to how discounts work.
- Case-insensitive or trimmed region codes (accepting `nl` or `" NL "`).

## Open questions
- [ ] Design only: placement of the new tests (e.g. `test/tax.test.js`, `test/invoice.test.js`) is left to /design. No functional questions remain. — owner: developer

## Acceptance criteria
- AC-1 (Scenario 1): `calculateInvoice` with region `NL` does not throw.
- AC-2 (Scenario 1): One line of quantity 2 at 4999 cents for `NL` returns `subtotalCents` 9998, `discountCents` 0, `taxCents` 2100, `totalCents` 12098.
- AC-3 (Scenario 2): The result for `NL` has `taxRatePercent` 21.
- AC-4 (Scenario 3): Regions `"nl"` and `" NL "` each throw `Unknown tax region: <code>`.
- AC-5 (Scenario 4): The Tax table in `docs/domain/pricing-rules.md` contains exactly one new row, `| NL | 21% |`.
- AC-6 (Scenario 5): All existing tests pass unchanged, and IN, UK, US, DE, ES keep their rates.

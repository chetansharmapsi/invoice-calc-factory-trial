Status: Groomed — ready for /design

## Epic
Standalone.

## Purpose
Support agents are asked "what tax rate did you charge me?". Today a billing tool has to work the rate out from the amounts, which is error-prone and rounding-sensitive. `calculateInvoice` already knows the rate it used, so it should return it. This feature adds that rate to the result, so every tool can show the customer the same, exact rate.

Basis: ticket #11 text; `docs/domain/pricing-rules.md` (Tax table, rates in percent; unknown regions must be refused); `CLAUDE.md` (adding fields to the result is fine; the people affected by a wrong number are the invoiced customers).

Classification: small enhancement (one new additive field on an existing result). Capabilities and roadmap reads skipped: no specific reason to check. The board was not consulted (no board access in this unattended session).

## Scope
- Add a field `taxRatePercent` (a number, the rate in percent used for the invoice's region) to the object returned by `calculateInvoice` in `src/index.js`.
- Make the rate for the invoice's region available from `src/tax.js` for this purpose, taken from the same table (`RATES`) that tax is calculated from, so the reported rate and the charged rate cannot differ. (How is left to /design.)
- Update the JSDoc return type of `calculateInvoice`.
- Add tests for the new field.

What this does NOT include:
- Any change to the rates themselves (the `RATES` values, and the Tax table in `docs/domain/pricing-rules.md`).
- Any change to rounding (`roundCents` in `src/money.js`) or to the order of calculation.
- Showing the rate in text. The groomed `docs/features/invoice-summary-text/` feature (`formatInvoiceSummary`) is not touched and is not changed to print the rate.
- Any change to how an unknown region is refused (`Unknown tax region: <code>`).
- Renaming, removing or changing the value of any field the result has today.

## Scenarios in scope
1. A developer calculates an invoice for region `IN` and the result has `taxRatePercent` 18.
2. A developer calculates an invoice for region `US` and the result has `taxRatePercent` 0.
3. A developer calculates an invoice for any other known region (`UK`, `DE`, `ES`) and the result has that region's rate.
4. A developer passes an unknown region and the invoice is refused exactly as today.
5. A developer of an existing tool reads the fields the result has today and finds them unchanged.

Scenario confirmation: scenarios 1, 2, 4 and 5 are stated by the ticket's acceptance criteria; scenario 3 follows from "the rate used for the invoice's region". No person was available in this unattended session, so they are taken as confirmed from the ticket text.

## Consumer check
- Signal: `taxRatePercent` (new field on the `calculateInvoice` result)
- Classification: New — no code or document reads this name today (searched below), and it changes no existing reading; the result's existing fields are unchanged.
- Override: none

- Signal: `RATES` / the tax rate for a region (existing table in `src/tax.js`)
- Classification: Existing — the feature exposes a value that is currently read only by `taxFor`, so the check was run.
- Override: none
- Search terms: `taxRatePercent`, `taxRate`, `tax_rate`, `RATES`, `taxFor`, `calculateInvoice`
- Repos searched: this repo only (single-repo project) · Not reachable: none
- Concept map: no concept map found
- Consumers found:
  - `calculateInvoice` in `src/index.js` (calls `taxFor`; the place the new field is added) → In scope, Scenarios 1–3
  - `taxFor` in `src/tax.js` (only reader of `RATES`) → In scope, Scenarios 1–3 (the rate must come from the same table)
  - `docs/domain/pricing-rules.md` Tax table → Excluded, see Out of scope (rates unchanged)
  - `formatInvoiceSummary` (planned, `docs/features/invoice-summary-text/`; not yet in code) → Excluded, see Out of scope
- Test-only hits: 2 files (`test/invoice.test.js`, `test/tax.test.js`); the only deep comparison is on `r.lines`, so an added top-level field does not affect existing assertions
- Map discrepancies: none

## User stories / use cases
- As a support agent using a billing tool, I want the invoice result to state the tax rate charged, so that I can answer "what rate did you charge me?" correctly. (Scenarios 1, 2, 3)
- As a billing-tool developer, I want unknown regions to keep being refused, so that a bad region is never shown with a made-up rate or taxed at zero. (Scenario 4)
- As a developer of an existing tool, I want every current field to keep its name and value, so that nothing I already ship changes. (Scenario 5)

## Functional requirements
1. REQ-1 (Scenarios 1, 2, 3): The result of `calculateInvoice` has a field `taxRatePercent`, a number, equal to the tax rate in percent used for the invoice's region.
2. REQ-2 (Scenario 1): For region `IN`, `taxRatePercent` is 18.
3. REQ-3 (Scenario 2): For region `US`, `taxRatePercent` is 0.
4. REQ-4 (Scenario 3): For `UK`, `DE` and `ES`, `taxRatePercent` is 20, 19 and 21.
5. REQ-5 (Scenarios 1–3): `taxRatePercent` is the same rate that `taxCents` was calculated with; it is never derived from the amounts.
6. REQ-6 (Scenario 4): An unknown region throws the same error as today (`Unknown tax region: <code>`); no result is returned.
7. REQ-7 (Scenario 5): `subtotalCents`, `discountCents`, `taxCents`, `totalCents` and `lines` keep their names, types and values for every input.

## Non-functional requirements
- Money stays integer cents; `taxRatePercent` is a rate in percent, not money, and is not rounded or reformatted.
- Backwards compatible: adding a field is allowed by `CLAUDE.md`; nothing is renamed or removed.
- No new dependencies.

## Context
- Board not consulted: no board access in this session; the board was not read, and the related open-story check was skipped.
- The rates are owned by the billing team (`docs/domain/pricing-rules.md`); this feature only reports them.
- Overlap noted: `docs/features/invoice-summary-text/requirements.md` lists "Any change to the object `calculateInvoice` returns" as out of scope for that feature. That is a different feature; this one adds a field and does not alter that feature's summary lines.

## Out of scope
- Any change to the rates themselves, including the Tax table in `docs/domain/pricing-rules.md`.
- Any change to rounding.
- Showing the rate in text, including any change to the planned `formatInvoiceSummary`.
- Any change to the error for unknown regions.

## Open questions
- [ ] Design (deferred to /design): how `src/tax.js` exposes the rate so the reported rate and the charged rate share one source; test placement. No functional gaps remain. — owner: developer

## Acceptance criteria
- AC-1 (Scenario 1): `calculateInvoice` for region `IN` returns `taxRatePercent` strictly equal to 18, and `typeof` it is `number`.
- AC-2 (Scenario 2): `calculateInvoice` for region `US` returns `taxRatePercent` strictly equal to 0.
- AC-3 (Scenario 3): `UK`, `DE` and `ES` return 20, 19 and 21.
- AC-4 (Scenario 4): A region not in the table (e.g. `FR`) still throws `Unknown tax region: FR`.
- AC-5 (Scenario 5): For an `IN` invoice with one line of 10000 cents, `subtotalCents` 10000, `discountCents` 0, `taxCents` 1800, `totalCents` 11800 and `lines` are unchanged; the only new key on the result is `taxRatePercent`.
- AC-6 (Scenario 5): All existing tests pass unchanged.

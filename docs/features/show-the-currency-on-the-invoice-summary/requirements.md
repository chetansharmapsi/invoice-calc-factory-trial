Status: Groomed — ready for /design

## Epic
Standalone.

## Purpose
The text summary of an invoice shows plain numbers (`Total: 120.98`), so customers in different countries cannot tell which currency applies and support gets questions about it. This feature lets an invoice carry an optional currency code (EUR, GBP, USD or INR) and shows it after every amount in the summary, so the customer can read the invoice unambiguously.

Basis: ticket #22 "Why"; `CLAUDE.md` (people affected by a wrong or unclear number are the invoiced customers).

Classification: small enhancement (an optional label on an existing input, one new result field, a suffix in the summary). The ticket carries no labels and no board access exists in this session, so the classification is from the ticket text. Capabilities and roadmap reads skipped: no `product-capabilities.md`, plans or epics exist.

## Scope
- `calculateInvoice` (`src/index.js`) accepts an optional input `currency`; allowed values exactly `"EUR"`, `"GBP"`, `"USD"`, `"INR"`.
- A `currency` not in that list (e.g. `"eur"`, `"JPY"`, `""`, a number) is refused with `Unknown currency: <value>`.
- The result of `calculateInvoice` gains a field `currency`: the value given, or `null` when none was given.
- `formatInvoiceSummary` (`src/summary.js`) appends a space and the currency code to every amount line when the result has a currency.
- Add one bullet under "Amounts" in `docs/domain/pricing-rules.md`: `- An invoice may carry a currency code (EUR, GBP, USD or INR). It is a label only: amounts are never converted.` (a change the ticket names explicitly).
- Add tests for each behaviour above.

What this does NOT include:
- Currency symbols such as € or £.
- Exchange rates or conversion between currencies.
- A different number of decimals per currency; `formatCents` in `src/money.js` is untouched.
- Tying a currency to a tax region; `src/tax.js` is untouched.
- Any change to line validation, rounding, discount (`src/discount.js`) or tax calculation.
- Any other field of the `calculateInvoice` result (only an addition; no rename or removal).

## Scenarios in scope
1. A developer passes a valid currency (e.g. `EUR`) and the result carries it in `currency`; all amounts are identical to the same invoice without a currency.
2. A developer passes no currency; the result has `currency: null` and everything else works as today.
3. A developer passes a currency not in the list and the invoice is refused with `Unknown currency: <value>`.
4. A summary is produced from a result that has a currency; every amount line (Subtotal, Discount when present, Tax, Total) ends with ` <code>`.
5. A summary is produced from a result with no currency (`null` or missing); the text is exactly as today.
6. The business rules document states that currency is a label only.

Scenario confirmation: no person was available in this unattended session; each scenario is taken as confirmed from the ticket's "What we want", "Example" and "Documents" sections.

## Consumer check
- Signal: `calculateInvoice` result shape (new field `currency`)
- Classification: New — the field is added and nothing reads it today; no existing reading changes (adding fields is non-breaking per `CLAUDE.md`).
- Override: none

- Signal: `formatInvoiceSummary` output text
- Classification: Existing — it changes how the existing summary text is produced (when a currency is present).
- Override: none
- Search terms: `formatInvoiceSummary`, `formatCents`, `summary`, `Subtotal:`, `Total:`, `currency`
- Repos searched: this repo only (single-repo project) · Not reachable: none
- Concept map: no concept map found
- Consumers found:
  - `src/index.js` re-exports `formatInvoiceSummary` → nothing to change
  - `src/summary.js` itself → In scope, Scenarios 4 and 5
  - Other consumers of the summary text (tools of the billing team) are outside this repo and not declared → not searchable; they see changed text only when they pass a currency
- Test-only hits: 1 file (`test/summary.test.js`)
- Map discrepancies: none

## User stories / use cases
- As a billing-tool developer, I want to pass a currency code with an invoice, so that the invoice says which currency it is in. (Scenarios 1, 2)
- As a billing-tool developer, I want an unsupported currency refused with a clear error, so that a typo never reaches a customer's invoice. (Scenario 3)
- As a customer, I want each amount on my invoice summary to show its currency code, so that I know what I am being charged. (Scenario 4)
- As a developer of an existing tool, I want invoices without a currency to produce exactly the same result and text as today, so that nothing I already ship changes. (Scenario 5)
- As a member of the billing team, I want the rules document to say currency is only a label, so that nobody assumes conversion happens. (Scenario 6)

## Functional requirements
1. REQ-1 (Scenario 1): `calculateInvoice` accepts an optional `currency` of exactly `"EUR"`, `"GBP"`, `"USD"` or `"INR"` (case-sensitive). An input `currency` of `null` or `undefined` counts as missing.
2. REQ-2 (Scenario 1): The result has `currency` equal to the value given.
3. REQ-3 (Scenario 1): No amount changes because of the currency; subtotal, discount, tax and total equal those of the same invoice without it.
4. REQ-4 (Scenario 2): When no currency is given (missing, `null` or `undefined`), the result has `currency: null` and all other values are as today.
5. REQ-5 (Scenario 3): Any other value (e.g. `"eur"`, `"JPY"`, `""`, a number) is refused with the error `Unknown currency: <value>`, and no partial result is returned.
6. REQ-6 (Scenario 4): When the result has a currency, `formatInvoiceSummary` ends every amount line with one space and the code: `Subtotal: 99.98 EUR`, `Discount: -10.00 EUR` (only when there is a discount), `Tax: 21.00 EUR`, `Total: 120.98 EUR`.
7. REQ-7 (Scenario 5): When the result has no currency (`null` or missing), the summary text is exactly as today.
8. REQ-8 (Scenario 4): When the result has a `currency` that is not one of the four codes (a hand-built object), `formatInvoiceSummary` throws `Not a calculated invoice`.
9. REQ-9 (Scenario 6): `docs/domain/pricing-rules.md` has exactly one new bullet under "Amounts", with the ticket's wording.

## Non-functional requirements
- Money stays integer cents; the currency is a string label and never takes part in arithmetic.
- Backwards compatible: only a field is added to the result; existing callers and the summary for currency-less results are unchanged.
- No new dependencies.

## Context
- Board not consulted: no board access in this session; recorded as a limitation.
- The allowed currency list and the error text come from the ticket. Pricing rules are owned by the billing team; the requester is taken to speak for them.
- Example from the ticket: region `DE`, currency `EUR`, one line 2 × 49.99 gives `Subtotal: 99.98 EUR`, `Tax: 19.00 EUR`, `Total: 118.98 EUR`.

## Out of scope
- Currency symbols such as € or £.
- Exchange rates or converting between currencies.
- A different number of decimals per currency.
- Tying a currency to a tax region.
- Case-insensitive currency codes or other codes (e.g. `JPY`).

## Open questions
- [x] Is input `currency` `null`/`undefined` treated as missing? Yes (REQ-1, REQ-4) — answered by chetansharmapsi, 2026-12-11.
- [x] Summary of a result with an unlisted `currency`? Throw `Not a calculated invoice` (REQ-8) — answered by chetansharmapsi, 2026-12-11.
- No open functional questions remain.

## Acceptance criteria
- AC-1 (Scenario 1): `calculateInvoice` with currency `EUR`, `GBP`, `USD` and `INR` each returns `currency` equal to that code and does not throw.
- AC-2 (Scenario 1): For region `DE`, one line of 2 × 49.99, the totals with and without `EUR` are identical.
- AC-3 (Scenario 2): Without a currency the result has `currency: null` and all other fields equal today's values.
- AC-4 (Scenario 3): `"eur"`, `"JPY"`, `""` and a number each throw `Unknown currency: <value>`.
- AC-5 (Scenario 4): The ticket example yields exactly `Subtotal: 99.98 EUR\nTax: 19.00 EUR\nTotal: 118.98 EUR`.
- AC-6 (Scenario 4): With a discount and a currency, the line `Discount: -10.00 EUR` appears between Subtotal and Tax.
- AC-7 (Scenario 5): A result with `currency: null`, and one without a `currency` property, give the same summary text as today.
- AC-8 (Scenario 2): Input `currency: null` and `currency: undefined` give `currency: null` in the result and do not throw.
- AC-9 (Scenario 4): `formatInvoiceSummary` on a result with `currency: "JPY"` throws `Not a calculated invoice`.
- AC-10 (Scenario 6): `docs/domain/pricing-rules.md` has the one new bullet under "Amounts", and no other change.

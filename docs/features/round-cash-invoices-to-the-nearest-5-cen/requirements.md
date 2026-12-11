Status: Draft — NOT ready for /design (3 functional gaps open, see Open questions)

## Epic
Standalone.

## Purpose
Shops in some countries no longer use 1 and 2 cent coins, so a cash total is rounded at the till. Our invoices show the exact total, so the printed invoice and the till receipt differ by a few cents. This feature lets a billing tool ask `calculateInvoice` for a cash-rounded total, so the invoice matches the till receipt, and shows the rounding as its own amount so the customer can see it.

Basis: ticket #24 text; `CLAUDE.md` (money is integer cents, rounding only through `roundCents`, bad input throws, adding result fields is fine); `docs/domain/pricing-rules.md` (rounding is half up to the cent; discount is shown as its own amount).

Classification: small enhancement (one optional input, one additive result field, one summary line). Capabilities and roadmap reads skipped: no specific reason to check. The board was not consulted (no board access in this unattended session). Purpose taken as confirmed from the ticket's "Why".

## Scope
- Accept an optional input `cashPayment` on `calculateInvoice` (`src/index.js`). Missing or `false`: result identical to today.
- When `cashPayment` is `true`, round the total for cash and return it as `totalCents`.
- Add result field `cashRoundingCents` = rounded total − exact total (negative, zero or positive); always `0` when `cashPayment` is not `true`.
- Refuse a `cashPayment` that is not `true`/`false` (when present) with an actionable `Error`.
- `formatInvoiceSummary` (`src/summary.js`) prints `Cash rounding: <amount>` between Tax and Total, only when `cashRoundingCents` is not 0.
- Add the agreed cash-rounding rule to `docs/domain/pricing-rules.md` once the open points are answered.
- Update JSDoc and add tests.

What this does NOT include:
- Card or bank payments: never rounded.
- Rounding of single lines (`src/lines.js`).
- Any change to subtotal, discount or tax values, to the tax rates, or to the half-up rule of `roundCents`.
- Renaming or removing any existing result field.

## Scenarios in scope
1. `cashPayment` missing or `false`: invoice calculated exactly as today; `cashRoundingCents` is 0.
2. `cashPayment: true` and the exact total is already a multiple of 5 cents: total unchanged, `cashRoundingCents` 0.
3. `cashPayment: true` and the exact total is not a multiple of 5: `totalCents` is the rounded total, `cashRoundingCents` is the difference (negative or positive), subtotal/discount/tax unchanged.
4. `cashPayment: true` with a very small total (below 3 cents) — behaviour undecided (open question 3).
5. `cashPayment` is neither `true` nor `false`: invoice refused with an error.
6. The text summary of a cash-rounded invoice shows `Cash rounding: <amount>` between Tax and Total; the line is absent when the amount is 0.
7. `cashPayment: true` in different regions — which regions apply is undecided (open question 2).

Scenario confirmation: scenarios 1–3, 5, 6 are stated in the ticket's "What we want"; 4 and 7 come from the ticket's "Not decided yet". No person was available, so they are taken from the ticket text.

## Consumer check
- Signal: `cashPayment` (new input) and `cashRoundingCents` (new result field)
- Classification: New — nothing reads these names today (searched below) and no existing reading changes when they are absent.
- Override: none

- Signal: `totalCents` (existing result field; its value changes when `cashPayment` is true)
- Classification: Existing — it is read and derived today.
- Override: none
- Search terms: `totalCents`, `total_cents`, `total`, `Total:`
- Repos searched: this repo only · Not reachable: none
- Concept map: no concept map found
- Consumers found:
  - `src/summary.js` `formatInvoiceSummary` (prints `Total:`; must also print the rounding line) → In scope, Scenario 6
  - `src/index.js` `calculateInvoice` (produces it) → In scope, Scenarios 1–3
- Test-only hits: 3 files (`test/invoice.test.js`, `test/tax.test.js`, `test/summary.test.js`)
- Map discrepancies: none

## User stories / use cases
- As a shop's billing-tool developer, I want to request a cash-rounded total, so that the invoice matches the till receipt.
- As a developer of an existing tool, I want invoices without `cashPayment` unchanged, so that nothing I built breaks.
- As a customer paying cash, I want the rounding shown as its own line, so that I can see why the total differs from the exact amount.
- As a developer, I want a bad `cashPayment` value refused, so that a typo never silently gives an exact or rounded total.

## Functional requirements
1. REQ-1 (Scenario 1): Missing or `false` `cashPayment` gives today's result, plus `cashRoundingCents: 0`.
2. REQ-2 (Scenarios 2, 3): With `cashPayment: true`, `totalCents` is the cash-rounded total, by the rule to be agreed (open question 1).
3. REQ-3 (Scenarios 2, 3): `cashRoundingCents` = rounded total − exact total; may be negative, zero or positive.
4. REQ-4 (Scenario 3): `subtotalCents`, `discountCents`, `taxCents` and line totals are never changed by cash rounding.
5. REQ-5 (Scenario 4): Totals below 3 cents behave as agreed (open question 3).
6. REQ-6 (Scenario 5): A `cashPayment` that is present and not a boolean is refused with an `Error` whose message names the field and the allowed values.
7. REQ-7 (Scenario 6): The summary shows `Cash rounding: <amount>` between Tax and Total only when `cashRoundingCents` is not 0, formatted like the other amounts (a negative amount shows its sign).
8. REQ-8 (Scenario 7): Regions to which cash rounding applies, as agreed (open question 2).
9. REQ-9 (all): The agreed rule is recorded in `docs/domain/pricing-rules.md`.

## Non-functional requirements
- Money stays integer cents; no floating point; rounding for cash must not break the "half up only through `roundCents`" convention for tax and discount.
- Adding `cashRoundingCents` is additive and not a breaking change to the public result shape.
- Every behaviour change has a `node:test` test.

## Context
- Board not consulted (no access in this session). No `decisions-log.md` existed.
- The ticket's "below 3 cents rounds to 0" example assumes nearest-5, yet the ticket lists the direction as undecided.
- Unclear whether a summary created from a result lacking `cashRoundingCents` (older results) must still work — design question, but the summary should not start refusing such input without a decision (/design).

## Out of scope
- Card or bank payments (never rounded).
- Rounding of single lines.
- Surfaces other than `calculateInvoice` and `formatInvoiceSummary`: none found.

## Open questions
- [ ] (Functional gap) Is the total rounded to the nearest 5 cents (1–2 down, 3–4 up), always down, or always up? — owner: billing team
- [ ] (Functional gap) Does cash rounding apply in every region (IN, UK, US, DE, ES), or only some, and which? — owner: billing team
- [ ] (Functional gap) What happens to an exact total of 1 or 2 cents (nearest-5 gives 0), and to a total of 0? Allowed as 0, bumped to 5, or refused? — owner: billing team
- [ ] (Design question) Should the summary keep working for results without `cashRoundingCents`? — owner: /design

## Acceptance criteria
- AC-1 (Scenario 1): Without `cashPayment`, or with `false`, every existing field equals today's value and `cashRoundingCents` is 0.
- AC-2 (Scenario 2): With `cashPayment: true` and an exact total that is a multiple of 5, `totalCents` is unchanged and `cashRoundingCents` is 0.
- AC-3 (Scenario 3): With `cashPayment: true` and an exact total that is not a multiple of 5, `totalCents` is a multiple of 5 chosen by the agreed rule and `cashRoundingCents` equals `totalCents` minus the exact total.
- AC-4 (Scenario 3): Subtotal, discount, tax and line totals equal their values without `cashPayment`.
- AC-5 (Scenario 4): Totals of 1 and 2 cents behave as agreed.
- AC-6 (Scenario 5): `cashPayment` values such as `"true"`, `1`, `null`, `"yes"` throw an `Error`; `true` and `false` do not.
- AC-7 (Scenario 6): Summary of a rounded invoice has `Cash rounding: <amount>` between the Tax and Total lines; summary with `cashRoundingCents` 0 has no such line.
- AC-8 (Scenario 7): Cash rounding applies in exactly the agreed regions.
- AC-9: `docs/domain/pricing-rules.md` contains the agreed rule.

# Add an early payment discount — Requirements

Status: Draft — NOT ready for /design. Blocked on three functional gaps (see Open questions).
Groomed: 2026-12-11 (unattended factory groom; no person in session)
Ticket: 26

## Epic
<!-- standalone -->

## Purpose
Customers who pay quickly improve cash flow, and Sales wants to reward them with a small discount
that is clearly visible on the invoice. This feature lets a caller of `calculateInvoice` say the
customer qualifies (`earlyPayment: true`) and gets one agreed discount, reported as its own amount,
so every billing tool shows the same discounted invoice. It serves the developers of the billing
tools and, through them, customers who pay early.

## Scope
- `calculateInvoice` accepts an optional input `earlyPayment`; missing or `false` means no discount.
- When `earlyPayment` is `true`, an early payment discount is applied (rate, order and cap: see Open questions).
- The result has a new field `earlyPaymentDiscountCents`, a whole number of cents, 0 when there is no discount.
- `formatInvoiceSummary` shows `Early payment discount: -<amount>` on its own line, only when the amount is above 0.
- Any `earlyPayment` value other than `true`, `false` or missing is refused with an error.
- Rounding is half up to the nearest cent, through `roundCents`.
- `docs/domain/pricing-rules.md` "Discounts" gets the agreed rule once the open questions are answered.

What this does NOT include:
- Any change to the meaning of `discountCents` (it stays the bulk discount only; `src/discount.js` `bulkDiscountFor` is unchanged).
- Checking when the customer really paid; the caller tells us with the flag.
- Any change to tax rates or regions (`src/tax.js`).
- Any other discount type (coupon codes, per-customer rates, per-line discounts).
- Payment due date logic (`docs/domain/payment-terms.md`, `src/due-date.js`).

## Scenarios in scope
Confirmed from the ticket text, which lists each behaviour explicitly (no person was available to confirm one at a time; see Context):
1. Early payment: an invoice with `earlyPayment: true` gets the discount, reported in `earlyPaymentDiscountCents`.
2. No early payment: `earlyPayment` missing or `false` gives `earlyPaymentDiscountCents` 0 and totals exactly as today.
3. Early payment on an invoice that also gets the bulk discount: both discounts apply, `discountCents` still holds the bulk discount only.
4. Invalid `earlyPayment` value (anything not `true`/`false`): the invoice is refused with an error.
5. The text summary shows the early payment discount line when the amount is above 0, and omits it otherwise.

## Consumer check
- Signal: `earlyPaymentDiscountCents` and `earlyPayment`
- Classification: New — nothing reads either name today (searched below) and no existing reading changes.
- Override: none

- Signal: `subtotalCents` / `taxCents` / `totalCents` in the result of `calculateInvoice`
- Classification: Existing — with `earlyPayment: true`, the amount tax is calculated on and the total change.
- Override: none
- Search terms: `subtotalCents`, `taxCents`, `totalCents`, `discountCents`, `calculateInvoice`, `formatInvoiceSummary`, `earlyPayment`, `early`
- Repos searched: invoice-calc · Not reachable: the internal tools that import this library (see Context)
- Concept map: no concept map found
- Consumers found:
  - `src/index.js` `calculateInvoice` (invoice-calc) → In scope, Scenarios 1–4
  - `src/summary.js` `formatInvoiceSummary` (invoice-calc) → In scope, Scenario 5
- Test-only hits: 4 files (`test/invoice.test.js`, `test/tax.test.js`, `test/summary.test.js` and others using the result shape; `test/tax.test.js` asserts the exact key list of the result and will need the new key)
- Map discrepancies: none

## User stories / use cases
- As a billing-tool developer, I want to pass `earlyPayment: true`, so that the early payer gets the agreed discount without my tool computing it. (Scenario 1)
- As a billing-tool developer, I want invoices without the flag to be unchanged, so that nothing I rely on breaks. (Scenario 2)
- As a billing-tool developer, I want both discounts to apply and be reported separately, so that the invoice shows the customer each one. (Scenario 3)
- As a billing-tool developer, I want a wrong `earlyPayment` value refused, so that a typo such as `"true"` never silently gives or withholds a discount. (Scenario 4)
- As a customer reading the invoice, I want the early payment discount on its own line, so that I can see what I saved. (Scenario 5)

## Functional requirements
1. REQ-1 (Scenario 1): When `earlyPayment` is `true`, an early payment discount is calculated at the agreed rate (OQ-1), rounded half up to a whole cent.
2. REQ-2 (Scenario 1): The result includes `earlyPaymentDiscountCents`, a whole number of cents, on every invoice.
3. REQ-3 (Scenario 1): Tax is calculated on the amount after all discounts, and the total is that amount plus tax (pricing rules, "Order of calculation").
4. REQ-4 (Scenario 2): When `earlyPayment` is missing or `false`, `earlyPaymentDiscountCents` is 0 and every other field is exactly what it is today.
5. REQ-5 (Scenario 3): When the invoice also qualifies for the bulk discount, both apply; `discountCents` keeps meaning the bulk discount only and `earlyPaymentDiscountCents` holds the early payment discount only. The calculation order is decided in OQ-2.
6. REQ-6 (Scenario 3): No discount, alone or combined, makes any amount negative (pricing rules, "Discounts").
7. REQ-7 (Scenario 4): `earlyPayment` set to anything other than `true`, `false` or missing (including `null`, `"true"`, `1`, `0`) throws an `Error` with a message a developer can act on, and no result is returned.
8. REQ-8 (Scenario 5): The summary shows `Early payment discount: -<amount>` on its own line when `earlyPaymentDiscountCents` is above 0, and no such line when it is 0.
9. REQ-9 (Scenario 5): A result without `earlyPaymentDiscountCents` (for example one built before this change) is still accepted by the summary and shows no early payment line. Position of the new line relative to `Discount:` and `Tax:` is OQ-4.
10. REQ-10 (Scenario 1): If the agreed rules include a largest discount per invoice (OQ-3), the discount never exceeds it.

## Non-functional requirements
- Money stays in whole cents; rounding goes only through `roundCents`.
- Existing result fields keep their names and meanings; `earlyPaymentDiscountCents` is an addition (not a breaking change).
- Existing tests stay valid except where they assert the exact key list of the result.
- No new dependencies.

## Context
- Classified as a small enhancement to an existing capability (`calculateInvoice`): the ticket adds one optional input and one result field, and no board labels were readable.
- The board was not consulted (no board access in this stage; config says `Type: none`). Roadmap/plans were not read; none exist in `docs/` (no `plans/`, no `epics/`). No domain capabilities registry exists; for overlap `docs/features/*` was used: `bulk-discount` is the only related feature.
- Scenarios were not confirmed one by one with a person; they follow the ticket's "What we want" list. A person should glance at the scenario list when answering the open questions.
- The internal tools that import this library are in other repos and were not searched. Adding a field and an optional input does not break them.
- `docs/domain/pricing-rules.md` currently says no discount exists beyond the bulk discount; that file must be updated only after the rule is agreed (the ticket says so). It has not been changed in this stage.

## Out of scope
- Checking when the customer really paid; the caller tells us with the flag.
- Any change to tax rates or regions.
- Making the rate configurable by callers (unless the answer to OQ-1 says otherwise).
- Coupon codes, per-customer discounts, per-line discounts.
- Changes to `discountCents` (bulk discount only).

## Open questions
Functional gaps (must be answered before /design; owner: billing team / Sales, who own `docs/domain/pricing-rules.md`):
- [ ] OQ-1 What is the early payment discount rate (percent of what amount)? — owner: billing team / Sales
- [ ] OQ-2 When an invoice has both discounts, is the early payment discount taken off the subtotal or off the subtotal after the bulk discount? — owner: billing team / Sales
- [ ] OQ-3 Is there a largest early payment discount per invoice, and if so what amount? — owner: billing team / Sales
Minor functional point:
- [ ] OQ-4 Where does the `Early payment discount:` line sit in the summary (assumed: directly after `Discount:`, before `Tax:`)? — owner: billing team
Design question (deferred to /design):
- [ ] DQ-1 Wording of the error message for an invalid `earlyPayment`, and where the check sits relative to other input checks — owner: developer in /design

## Acceptance criteria
Concrete amounts depend on OQ-1 to OQ-3 and are added when they are answered. Conditions that hold regardless:
- AC-1 (Scenario 1): `earlyPayment: true` on a valid invoice gives `earlyPaymentDiscountCents` above 0 equal to the agreed rate applied to the agreed base, rounded half up.
- AC-2 (Scenario 1): `taxCents` is calculated on the amount after all discounts and `totalCents` = that amount + tax.
- AC-3 (Scenario 2): With `earlyPayment` missing or `false`, `earlyPaymentDiscountCents` is 0 and all other fields equal the result today; all existing tests pass (except the exact-key-list assertion, which gains the new key).
- AC-4 (Scenario 3): With both discounts, `discountCents` equals the bulk discount alone and `earlyPaymentDiscountCents` the early payment discount alone, matching the order decided in OQ-2.
- AC-5 (Scenario 3): No amount in the result is negative for any combination of discounts.
- AC-6 (Scenario 4): `earlyPayment` of `null`, `"true"`, `"false"`, `1`, `0` each throws an `Error`; `true`, `false` and missing do not.
- AC-7 (Scenario 5): The summary of a result with `earlyPaymentDiscountCents` > 0 contains `Early payment discount: -<amount>` on its own line; with 0 it has no such line.
- AC-8 (Scenario 5): The summary of a result lacking `earlyPaymentDiscountCents` has no such line and does not throw.
- AC-9 (Scenario 1): A rate result that is not a whole cent is rounded half up (a test case is fixed once OQ-1 is answered).

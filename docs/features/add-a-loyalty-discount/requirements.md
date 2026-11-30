Status: DRAFT — not groomed. Blocked on functional questions (see Open questions).

## Epic
Standalone.

## Purpose
Sales wants to reward returning customers. Today `calculateInvoice` has no notion of a customer,
and only one discount (bulk). This feature lets an invoice say its customer is a loyalty customer
and gives that invoice a loyalty discount, shown as its own amount. It serves the developers of the
billing tools and, through them, returning customers. (Derived from the ticket text; no person has
confirmed it.)

## Scope
- The invoice input can say the customer is a loyalty customer.
- `calculateInvoice` applies a loyalty discount to a loyalty customer's invoice.
- The result reports the loyalty discount as its own amount.
- Tests for the above.

What this does NOT include:
- The existing bulk discount (`src/discount.js`) — its threshold and rate do not change.
- Tax rates or regions; line totals.
- Deciding who is loyal: the caller says so; the library does not track customers.

## Scenarios in scope
(Proposed from ticket acceptance criteria; not individually confirmed by a person.)
1. An invoice marked as a loyalty customer gets the loyalty discount.
2. A caller reads the loyalty discount as its own amount in the result.
3. An invoice not marked as loyal (including with the mark absent) gets exactly today's result.
4. A loyalty invoice that also qualifies for the bulk discount — behaviour UNDEFINED, see Q2.
5. An invoice with an invalid loyalty mark — behaviour UNDEFINED, see Q4.

## Consumer check
- Signal: `discountCents`, `taxCents`, `totalCents` in the result of `calculateInvoice`
- Classification: Existing — tax and total are derived from the amount after discounts; a second discount changes that derivation
- Override: none
- Search terms: `discountCents`, `bulkDiscountFor`, `taxCents`, `totalCents`, `calculateInvoice`, `loyal`, `loyalty`
- Repos searched: invoice-calc · Not reachable: internal billing tools that import this library (see Context)
- Concept map: no concept map found
- Consumers found:
  - `src/index.js` `calculateInvoice` (invoice-calc) → In scope, Scenarios 1–5
  - `docs/features/invoice-summary-text` (planned `formatInvoiceSummary`) reads `discountCents` → Undecided, see Q3
- Test-only hits: tests that call `calculateInvoice` (not counted individually)
- Map discrepancies: none — suggest creating a concept map

## User stories / use cases
- As a billing-tool developer, I want to mark an invoice as a loyalty customer's, so that the library applies the loyalty discount. (Scenario 1)
- As a billing-tool developer, I want the loyalty discount as its own amount, so that I can print it. (Scenario 2)
- As a billing-tool developer, I want non-loyalty invoices unchanged, so that nothing I rely on breaks. (Scenario 3)

## Functional requirements
Only what the ticket supports; amounts and rules are pending answers.
1. REQ-1 (Scenario 1): An invoice can carry a loyalty-customer mark (form: Q4).
2. REQ-2 (Scenario 1): When marked, a loyalty discount is taken off before tax (`pricing-rules.md`, "Order of calculation" step 3); the amount is pending Q1.
3. REQ-3 (Scenario 2): The result reports the loyalty discount as its own amount, whole cents, never negative (`pricing-rules.md`, Discounts).
4. REQ-4 (Scenario 3): Without the mark, or with it false, the result is identical to today's, field for field.
5. REQ-5: Existing tests pass unchanged.

## Non-functional requirements
- Money stays in whole cents; rounding half up through `roundCents`.
- Existing result fields keep names and meanings; new fields are additions only.
- Invalid input throws an actionable `Error`; never a partial or zero result.

## Context
- Board not consulted (no board access in this unattended session).
- `docs/domain/pricing-rules.md` says "No discount exists... first one is bulk discount" and defines no loyalty rule. The business rule must come from the billing team; it is not decided here.
- Internal tools importing the library were not searched.

## Out of scope
- Changes to the bulk discount, tax or line totals.
- Storing or looking up which customers are loyal.
- Other discounts (coupons, per-line).

## Open questions
- [ ] Q1 (functional): What is the loyalty discount — percentage of what amount, or fixed? Any minimum? — owner: Sales / billing team
- [ ] Q2 (functional): When an invoice is both loyal and bulk-qualifying, do both apply? If both, is loyalty taken on the subtotal or on the amount after the bulk discount? — owner: billing team
- [ ] Q3 (functional): Must `discountCents` stay the bulk discount only, or become the sum of all discounts, with a new field for the loyalty part? (Changing its meaning is a breaking change to a public contract.) — owner: billing team
- [ ] Q4 (functional): What does the invoice say, and what if it is not a boolean? (Name of the field; throw on non-boolean?) — owner: billing team
- [ ] Domain doc `pricing-rules.md` needs the agreed loyalty rule once answered — owner: billing team

## Acceptance criteria
Cannot be made testable until Q1–Q4 are answered. Known:
- AC-1 (Scenario 3): Invoices without the mark return exactly today's result; every existing test passes unchanged.
- AC-2 (Scenario 2): A loyalty invoice's result contains the loyalty discount as its own whole-cent amount.

Status: Groomed — ready for /design

## Epic
Standalone.

## Purpose
Last month a customer system sent an invoice with 40,000 lines and another with a quantity of 9,999,999, and both were calculated without complaint. This feature makes `calculateInvoice` refuse input that is clearly a mistake, with a message saying what is wrong, so that tool developers get an actionable error and customers are not sent absurd invoices.

Basis: ticket #23 text ("Why"); `CLAUDE.md` (invalid input throws an actionable `Error`; people affected by a wrong number are the invoiced customers).

Classification: small enhancement (new validation on an existing function; no new capability). Capabilities and roadmap reads skipped; no `product-capabilities.md`, plans or epics exist.

## Scope
- In `src/index.js`, refuse an invoice with more than 100 lines (`An invoice can have at most 100 lines`), checked before any per-line check.
- In `src/lines.js`, refuse a line with quantity above 10000 (`Quantity cannot be more than 10000: <description>`).
- In `src/lines.js`, refuse a line with unit price above 100000000 cents (`Unit price cannot be more than 100000000 cents: <description>`).
- In `src/lines.js`, refuse a line with a description longer than 200 characters (`A line description can have at most 200 characters`).
- Add a "Limits" section at the end of `docs/domain/pricing-rules.md` with exactly the four bullets from the ticket (already added in this stage; the ticket names this change explicitly).
- Add tests for each limit (just over refused, exactly at the limit accepted), for check order, and for unchanged existing behaviour.

What this does NOT include:
- Configurable limits.
- A limit on the invoice total.
- Any change to tax (`src/tax.js`), the bulk discount (`src/discount.js`) or the text summary (`src/summary.js`).
- Any change to existing error messages or to the shape returned by `calculateInvoice`.

## Scenarios in scope
1. An invoice with more than 100 lines is refused with `An invoice can have at most 100 lines`; exactly 100 is accepted.
2. A line with quantity above 10000 is refused with `Quantity cannot be more than 10000: <description>`; exactly 10000 is accepted.
3. A line with unit price above 100000000 cents is refused with `Unit price cannot be more than 100000000 cents: <description>`; exactly 100000000 is accepted.
4. A line with a description longer than 200 characters is refused with `A line description can have at most 200 characters`; exactly 200 is accepted.
5. When an invoice has several problems, the first one found stops the calculation; the line-count check comes before the per-line checks.
6. Everything refused today stays refused with the same message, and everything accepted today within the limits gives the same result.
7. The business rules document lists the four limits.

Scenario confirmation: no person was available in this unattended session; each scenario is stated by the ticket text ("What we want", "Documents") and is taken as confirmed from it.

## Consumer check
- Signal: `calculateInvoice` input validation (`invoice.lines` length, `line.quantity`, `line.unitPriceCents`, `line.description`)
- Classification: Existing — the change alters which inputs are accepted by existing code, so the check was run.
- Override: none
- Search terms: `lineTotal`, `calculateInvoice`, `lines`, `quantity`, `unitPriceCents`, `description`
- Repos searched: this repo only (single-repo project) · Not reachable: none
- Concept map: no concept map found
- Consumers found:
  - `calculateInvoice` in `src/index.js` (only caller of `lineTotal`; line-count check goes here) → In scope, Scenarios 1, 5
  - `lineTotal` in `src/lines.js` (per-line checks) → In scope, Scenarios 2–6
  - `formatInvoiceSummary` in `src/summary.js` (reads the result of `calculateInvoice`, not the raw input) → Excluded, see Out of scope
  - `bulkDiscountFor` in `src/discount.js` and `taxFor` in `src/tax.js` (work on totals, not on raw lines) → Excluded, see Out of scope
- Test-only hits: 3 files (`test/invoice.test.js`, `test/discount.test.js`, `test/summary.test.js`; to be confirmed by /design)
- Map discrepancies: none

## User stories / use cases
- As a billing-tool developer, I want an invoice with more than 100 lines refused with a clear message, so that an accidental 40,000-line invoice never gets a total. (Scenario 1)
- As a billing-tool developer, I want an absurd quantity refused with a message naming the line, so that I can find and fix the bad line. (Scenario 2)
- As a billing-tool developer, I want an absurd unit price refused with a message naming the line, so that a misplaced decimal never reaches a customer. (Scenario 3)
- As a billing-tool developer, I want an overlong description refused, so that garbage text in a line is caught early. (Scenario 4)
- As a billing-tool developer, I want a predictable order of checks, so that the same bad input always gives the same error. (Scenario 5)
- As a developer of an existing tool, I want valid invoices and existing errors to stay identical, so that nothing I already ship changes. (Scenario 6)
- As a member of the billing team, I want the limits written in the pricing rules, so that the document and the code agree. (Scenario 7)

## Functional requirements
1. REQ-1 (Scenario 1): `calculateInvoice` throws `An invoice can have at most 100 lines` when `invoice.lines` has more than 100 entries; 100 entries are accepted.
2. REQ-2 (Scenario 2): A line with `quantity` above 10000 throws `Quantity cannot be more than 10000: <description>`; exactly 10000 is accepted.
3. REQ-3 (Scenario 3): A line with `unitPriceCents` above 100000000 throws `Unit price cannot be more than 100000000 cents: <description>`; exactly 100000000 is accepted.
4. REQ-4 (Scenario 4): A line whose description is longer than 200 characters throws `A line description can have at most 200 characters`; exactly 200 is accepted. The message does not include the description.
5. REQ-5 (Scenario 5): The first problem found stops the calculation. The existing check that an invoice has at least one line runs first, then the 100-line check, then the lines are checked in order.
6. REQ-6 (Scenario 5, 6): Within one line, the existing checks (description present, quantity positive whole number, unit price whole number zero or more) run before the new limit checks, so any input refused today keeps today's message (for example, a line with quantity 20000 and unit price -1 still gets the unit-price message).
7. REQ-7 (Scenario 6): Every input accepted today and within the limits returns the same result as before; the returned shape is unchanged.
8. REQ-8 (Scenario 7): `docs/domain/pricing-rules.md` ends with a "Limits" section with exactly the four bullets from the ticket.

## Non-functional requirements
- Money stays integer cents; no floating point (project convention).
- Backwards compatible: no change to the public API shape; no new dependencies.
- Every behaviour change has a test (`npm test`).

## Context
- Board not consulted: board type is `none` in `.claude/pai-orbit-config.md`, and this session has no board access.
- The limits are stated in the ticket as agreed with the billing team (owner of `docs/domain/pricing-rules.md`).
- Order within a line (REQ-6) follows from the ticket's rule that everything refused today stays refused with the same messages.
- Assumption: "characters" in the description limit means the length of the string as the language counts it; the ticket gives no special rule for emoji or other multi-unit characters.
- Largest possible line total under the limits is 10000 × 100000000 = 10^12 cents, well within safe integer range.

## Out of scope
- Making the limits configurable.
- A limit on the invoice total.
- Any change to tax (`src/tax.js`), discounts (`src/discount.js`) or the text summary (`src/summary.js`); these consume the calculated result, not the raw input, so need no change.

## Open questions
- [ ] Design (deferred to /design): how the description length is counted for multi-unit characters (the ticket does not say; plain string length is the assumed default). Does not affect any stated acceptance criterion. — owner: developer
- [ ] Design (deferred to /design): placement of the new tests (existing test files or a new one). — owner: developer

## Acceptance criteria
- AC-1 (Scenario 1): 101 valid lines throws `An invoice can have at most 100 lines`; 100 valid lines is accepted.
- AC-2 (Scenario 2): Quantity 10001 throws `Quantity cannot be more than 10000: <description>` with the line's description; quantity 10000 is accepted.
- AC-3 (Scenario 3): Unit price 100000001 throws `Unit price cannot be more than 100000000 cents: <description>`; 100000000 is accepted.
- AC-4 (Scenario 4): A 201-character description throws `A line description can have at most 200 characters`; 200 characters is accepted.
- AC-5 (Scenario 5): 101 lines where the first line also has quantity 10001 throws the 100-lines error. A line with both quantity 10001 and unit price 100000001 throws the quantity error. Two bad lines throw the error of the earlier line.
- AC-6 (Scenario 6): All existing tests pass unchanged; a line with quantity 0, a negative or fractional price, a missing description, an empty `lines` array and an unknown region each still throw their current messages, including when combined with an over-limit value on the same line (quantity 20000 with price -1 gives the unit-price message).
- AC-7 (Scenario 6): An invoice at all four limits at once (100 lines, quantity 10000, price 100000000, 200-character description) is calculated and returns a result of the same shape as today.
- AC-8 (Scenario 7): `docs/domain/pricing-rules.md` ends with a "Limits" section containing exactly the four bullets from the ticket.

Status: Groomed — ready for /design

## Epic
Standalone.

## Purpose
Billing tools print an invoice's amounts for a customer or a support agent. Today each tool builds
that text itself from the numbers `calculateInvoice` returns, and they do it differently. This
feature adds one function that turns a calculated invoice into a short text summary, so every tool
shows the same lines in the same order.

Groomed by a person (the billing team's developer) on 2026-11-30.

## Scope
- A new exported function `formatInvoiceSummary(result)` in the library.
- It takes the object `calculateInvoice` returns and returns one string.
- Tests for it.

What this does NOT include:
- Any change to how an invoice is calculated, to tax rates, to discounts or to rounding.
- Any change to the object `calculateInvoice` returns.
- Currency symbols, locales or translation. Amounts are shown with `formatCents`, as today.
- Printing, files, HTML or PDF.

## Scenarios in scope
1. A developer passes a calculated invoice with no discount and gets a summary with subtotal, tax
   and total.
2. A developer passes a calculated invoice with a discount and gets the same summary with a
   discount line between subtotal and tax.
3. A developer passes something that is not a calculated invoice and gets an error.

## Functional requirements
1. REQ-1 (Scenario 1): `formatInvoiceSummary(result)` returns a string of lines separated by `\n`,
   with no trailing newline.
2. REQ-2 (Scenario 1): The lines are, in this order: `Subtotal: <amount>`, `Tax: <amount>`,
   `Total: <amount>`.
3. REQ-3 (Scenario 2): When `discountCents` is greater than 0, a line `Discount: -<amount>` comes
   after the subtotal line and before the tax line. When it is 0, there is no discount line.
4. REQ-4 (Scenarios 1, 2): Each `<amount>` is produced by the existing `formatCents` function from
   the matching cents value. No other formatting is added.
5. REQ-5 (Scenario 3): When `result` is missing, or any of `subtotalCents`, `discountCents`,
   `taxCents`, `totalCents` is not a whole number, it throws an `Error` whose message is
   `Not a calculated invoice`.
6. REQ-6: `formatInvoiceSummary` is exported from `src/index.js` next to `calculateInvoice` and
   `formatCents`.

## Non-functional requirements
- Money stays integer cents inside the library.
- Backwards compatible: nothing that exists today changes.
- No new dependencies.

## Out of scope
- Line items in the summary (only the four amounts).
- Any change to `formatCents`.

## Open questions
- None.

## Acceptance criteria
- AC-1 (Scenario 1): For a result with `subtotalCents` 10000, `discountCents` 0, `taxCents` 1800,
  `totalCents` 11800, the summary has exactly three lines: subtotal, tax, total, in that order,
  each using `formatCents` of its value.
- AC-2 (Scenario 2): For a result with `subtotalCents` 200000, `discountCents` 20000, `taxCents`
  32400, `totalCents` 212400, the summary has exactly four lines, and the second is
  `Discount: -` followed by `formatCents(20000)`.
- AC-3 (Scenario 3): `formatInvoiceSummary(undefined)` and `formatInvoiceSummary({})` both throw
  `Not a calculated invoice`.
- AC-4: `require('./src/index.js').formatInvoiceSummary` is a function.
- AC-5: All existing tests pass unchanged.

# Design: Show the currency on the invoice summary

Status: Designed — ready for /build
Requirements: `requirements.md` (REQ-1..9, AC-1..10); answers in `decisions-log.md`

## Impact analysis
No `docs/wip/analysis-*.md` report is relevant. No shared-interface change detected — skipping analysis:
the change adds an optional input and one new result field (non-breaking per `CLAUDE.md`). The only
existing-behaviour change is the summary text, and only when a currency is present. The consumer check
in `requirements.md` found no other in-repo consumer. Board checks skipped (no board access in this
unattended session). No `docs/architecture/` documents exist; single library, no service boundaries.

## Decisions

### 1. Where the allowed list lives
Options: (a) a constant in `src/index.js` and a copy in `src/summary.js`; (b) new `src/currency.js`
exporting `CURRENCIES` and `assertCurrency`; (c) export the list from `summary.js` and import it in `index.js`.
Chosen: (b). Both `calculateInvoice` (REQ-1, 5) and `formatInvoiceSummary` (REQ-8) need the same list, so
one module avoids drift. `index.js` already requires `summary.js`, so (c) would couple the calculation to
the formatter. Cheap to change later; no ADR.

### 2. Validation rules
`normalizeCurrency(value)` in `src/currency.js`:
- `null` or `undefined` → returns `null` (REQ-1, REQ-4).
- a string that is exactly one of `EUR`, `GBP`, `USD`, `INR` (strict, case-sensitive, `includes` on a frozen array) → returns it.
- anything else → throws `Error('Unknown currency: ' + String(value))` (REQ-5). `String()` is used so a
  Symbol or an object does not cause a second, unhelpful TypeError. `""` gives `Unknown currency: `.

### 3. Where it runs in `calculateInvoice`
Options: (a) first, before line checks; (b) after the "at least one line" check and before any line maths.
Chosen: (b). The existing empty-invoice error keeps its precedence, and the currency is checked before any
calculation so no partial result exists (REQ-5). The invoice is read as `invoice.currency` only after the
`!invoice` guard. The result gets `currency` appended as a last key; nothing else changes (REQ-3). The
currency is never used in arithmetic.

### 4. Summary
`formatInvoiceSummary` keeps its current integer-field check. Then, with `result.currency` `null` or
`undefined`, the suffix is `''` (REQ-7). Otherwise `normalizeCurrency` must return a code, else it throws
`Not a calculated invoice` (REQ-8; catch the `Unknown currency` error and rethrow with that message, or
test membership with an `isCurrency` helper — build picks the simpler one). The suffix `' ' + code` is appended
to each of the Subtotal, Discount (only when `discountCents > 0`), Tax and Total lines (REQ-6). `formatCents` is untouched.
A hand-built result with `currency: ''` or `0` is therefore refused, not treated as missing.

### 5. Documentation
Add the single bullet from the ticket under "Amounts" in `docs/domain/pricing-rules.md`, after the rounding
bullet. The ticket names this change; no other edit to that file.

### 6. Tests
New file `test/currency.test.js` so existing test files stay unedited ("existing tests pass unchanged").
Build the invoice input in the shape used by `test/tax.test.js`.

## Build tasks
1. `src/currency.js`: `CURRENCIES = Object.freeze(['EUR','GBP','USD','INR'])`, `normalizeCurrency`, `isCurrency`.
2. `src/index.js`: validate `invoice.currency` after the lines check; add `currency` to the result; update the JSDoc `@param` and `@returns`.
3. `src/summary.js`: suffix per Decision 4; update the JSDoc.
4. `docs/domain/pricing-rules.md`: add the bullet.
5. `test/currency.test.js` (`node:test`):
   - EUR, GBP, USD, INR each accepted and returned in `currency` (AC-1).
   - DE, one line 2 × 49.99: totals equal with and without EUR (AC-2).
   - No currency → `currency: null`, other fields as today (AC-3); `null` and `undefined` same (AC-8).
   - `"eur"`, `"JPY"`, `""`, `5` each throw `Unknown currency: <value>` (AC-4).
   - Ticket example summary equals `Subtotal: 99.98 EUR\nTax: 19.00 EUR\nTotal: 118.98 EUR` (AC-5).
   - Discount case: `Discount: -10.00 EUR` sits between Subtotal and Tax (AC-6). Use a subtotal that triggers a discount per `src/discount.js`; take the exact values from `test/discount.test.js`.
   - `currency: null` and a missing property give today's text (AC-7).
   - Hand-built result with `currency: "JPY"` throws `Not a calculated invoice` (AC-9).
6. Run `npm test`; all existing tests must pass unchanged. Check AC-10 with `git diff` on the docs file (one added line).

## Risks
- Low. A summary consumer that parses amounts will see a suffix, but only when its caller passes a currency.
- A hand-built result with a falsy non-null currency (`''`, `0`) now throws in the summary; this follows the confirmed REQ-8.

## Open questions
None.

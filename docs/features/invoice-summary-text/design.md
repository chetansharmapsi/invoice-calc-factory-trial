# Invoice summary text — Design

Status: Designed — ready for /build
Ticket: 14
Requirements: `requirements.md` (no open questions; `decisions-log.md` absent, nothing to add)

## Impact analysis
No `docs/wip/analysis-*.md` report exists. No shared interface changes detected — skipping analysis:
the change adds one export and reads (never changes) the object `calculateInvoice` returns. No
existing export, field or behaviour changes. No `docs/architecture/` exists; single library, no
service boundaries. No ADR: every decision below is cheap to reverse.

## Design decisions
1. **Where it lives — new `src/summary.js`** exporting `formatInvoiceSummary(result)`, re-exported
   from `src/index.js` (REQ-6). Mirrors the one-concern-per-module layout (`tax.js`, `discount.js`).
   Alternative: inline in `index.js` — rejected, keeps `index.js` as wiring only and eases unit testing.
2. **Formatting** — only through `formatCents` from `src/money.js` (REQ-4); no new formatting, no
   rounding (inputs are already integer cents).
3. **Validation (REQ-5)** — throw `new Error('Not a calculated invoice')` when `result` is falsy or
   not an object, or when any of the four fields fails `Number.isInteger`. This also rejects
   `NaN`, `Infinity`, strings and `undefined` (so `{}` throws, AC-3). Validation runs before any
   output is built, so a partial summary is never returned. Negative integers are whole numbers and
   are accepted (the requirements do not restrict sign); `lines` is not read or validated.
4. **Build** — lines array `['Subtotal: …']`, then `Discount: -…` only if `discountCents > 0`,
   then `Tax: …`, `Total: …`; `join('\n')`, no trailing newline (REQ-1–3).
5. **Not coupled to calculateInvoice** — the function trusts the four numbers and does not
   recompute or cross-check totals (out of scope).

```mermaid
flowchart LR
  R[calculateInvoice result] --> V{4 fields whole numbers?}
  V -- no --> E[throw Not a calculated invoice]
  V -- yes --> B[Subtotal, Discount if > 0, Tax, Total via formatCents] --> J[join with newline]
```

## Test plan (node:test, `npm test`)
New `test/summary.test.js`:
- AC-1: 10000/0/1800/11800 -> exactly `Subtotal: 100.00\nTax: 18.00\nTotal: 118.00`.
- AC-2: 200000/20000/32400/212400 -> four lines, second is `Discount: -200.00`.
- No trailing newline; no discount line when 0.
- AC-3: `undefined`, `{}` throw `Not a calculated invoice`; also `null`, a field as string, a
  non-integer (`1.5`), `NaN`.
- AC-4: `require('../src/index.js').formatInvoiceSummary` is a function.
- End-to-end: `formatInvoiceSummary(calculateInvoice(...))` for a discounted invoice.
- AC-5: existing tests are not modified.

## Docs
- JSDoc on the new function. `README.md`: add a one-line mention of the function if it lists the
  public API (check during build). `docs/domain/pricing-rules.md` is not touched.

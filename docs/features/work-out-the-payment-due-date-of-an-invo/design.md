# Design: payment due date

Status: Designed — ready for /build
Source: `requirements.md`, `decisions-log.md` (ticket #28)

## Impact analysis
No shared interface changes detected — skipping analysis. This is a new function in a new file;
nothing under `src/` is edited and no existing code consumes a due date. No `docs/wip/analysis-*.md`
report applies. No `docs/architecture/` documents exist. Nothing here is irreversible, so no ADR.

## Shape
- `src/due-date.js` exports `{ dueDate }` (CommonJS). It is not re-exported from `src/index.js`
  (that file must not change); callers `require("invoice-calc/src/due-date")` or the relative path.
- Constants in the file: `DEFAULT_TERMS_DAYS = 30`, `MAX_TERMS_DAYS = 365`.

```mermaid
flowchart LR
  A[invoiceDate, termsDays] --> B{invoiceDate valid?}
  B -- no --> E1[throw Invalid invoice date]
  B -- yes --> C{termsDays omitted?}
  C -- yes --> D[30]
  C -- no --> F{integer 0..365?}
  F -- no --> E2[throw Invalid payment terms]
  F -- yes --> G[add days in UTC calendar]
  D --> G
  G --> H[format YYYY-MM-DD]
```

## Decisions

1. **Date arithmetic: UTC `Date`, not local.** Parse into year/month/day, build with `Date.UTC`
   (via `setUTCFullYear` so years 0000–0099 are not mapped to 1900s), add `termsDays` with
   `setUTCDate`, read back with `getUTC*`. No local-time API is used, so the result cannot depend on
   `TZ` or daylight saving (REQ-3, AC-8). Rejected: manual month-length tables (more code, more
   leap-year risk); local-time `Date` (breaks across DST/TZ).
2. **Invoice date validation: strict regex then round trip.** Accept only `typeof` string matching
   `/^\d{4}-\d{2}-\d{2}$/`; then rebuild the date and require its formatted year, month and day to
   equal the input, which rejects `2026-02-30`, month 13 and day 00. Numbers, `""`, `null`,
   `undefined` all fail the type or regex check. Message: `Invalid invoice date: ${String(value)}`.
3. **"Not given" means `undefined` only.** `termsDays === undefined` uses the default of 30. `null`,
   `""`, `"30"`, `NaN`, `Infinity`, negatives and fractions are given-but-invalid and throw
   `Invalid payment terms: <value>`. Check with `Number.isInteger(v) && v >= 0 && v <= 365`
   (`Number.isInteger` also rejects strings and `NaN`). Rationale: silent defaulting of `null`
   could hide a caller bug; the library convention is that bad input throws.
4. **Weekends unchanged, no cap on holidays.** The computed date is returned as is (REQ-8). No
   weekday logic at all.
5. **Validation order.** Invoice date is checked first, then terms. When both are bad, the invoice
   date error wins.
6. **Result outside year 0001–9999.** Input years are 4 digits, so `9999-12-31` plus terms could
   reach year 10000, which cannot be written as `YYYY-MM-DD`. The function throws an `Error`
   (`Due date out of range: <invoiceDate> + <termsDays> days`) rather than return a malformed string.
   Not in the ticket; chosen from the convention "never return a partial result". Low risk, one test.
7. **Money / pricing untouched.** No cents involved; `roundCents` not relevant.

## Tests (`test/due-date.test.js`, `node:test`)
- AC-1 to AC-4: leap year, year end, month end (`2026-01-31` + 30), zero terms, default terms.
- AC-5: invalid dates (`"2026-02-30"`, `"10/03/2026"`, `""`, `20260310`), plus `"2026-13-01"`,
  `"2026-00-10"`, `null`, `undefined`, and the exact message text.
- AC-6: invalid terms (`-1`, `1.5`, `"30"`, `NaN`, `null`, `Infinity`) with exact message.
- AC-7: Saturday and Sunday results unchanged.
- AC-10: 365 accepted, 366 throws `Invalid payment terms: 366`.
- AC-8: run a case under two `TZ` values, using `child_process.execFileSync(process.execPath, [...], { env: { TZ } })`
  (e.g. `Pacific/Auckland` and `America/Los_Angeles`) and compare output.
- Decision 6 out-of-range case; leap-day input `2028-02-29` + 365.
- Existing tests are not touched; `npm test` must stay green.

## Documents
`docs/domain/payment-terms.md` (new, written in build): default 30 days, 0–365 whole days,
weekends kept, no holidays, dates are plain calendar dates, error messages. Includes the answers
recorded 2026-12-11 in `decisions-log.md`. `pricing-rules.md` is not changed.

## Build size
4 files, all new: `src/due-date.js` (~40 lines), `test/due-date.test.js` (~90 lines),
`docs/domain/payment-terms.md` (~30 lines), plus this design. No services touched.

## Open questions
None. Decision 6 is the only point not backed by the ticket; it affects only years near 9999.

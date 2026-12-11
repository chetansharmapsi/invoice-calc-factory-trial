# Payment terms

How the due date of an invoice is worked out. Implemented by `dueDate(invoiceDate, termsDays)` in
`src/due-date.js`. Answers recorded 2026-12-11 in the ticket #28 decisions log.

## Rule
- The due date is the invoice date plus `termsDays` calendar days.
- Dates are plain calendar dates written `YYYY-MM-DD`. No time of day, no time zone.
- `termsDays` is optional. When it is not given (`undefined`), 30 days are used.
- `termsDays` must be a whole number from 0 to 365. 0 means the due date is the invoice date.
- A due date on a Saturday or Sunday is kept as is. It is never moved to Monday.
- Public holidays are not considered.

## Errors
- Invoice date not a real `YYYY-MM-DD` date (text only): `Invalid invoice date: <value>`.
- `termsDays` given but not a whole number from 0 to 365 (including `null`): `Invalid payment terms: <value>`.
- Invoice date is checked first; if both are bad, the invoice date error is thrown.
- A due date after year 9999 cannot be written and throws `Due date out of range: <invoiceDate> + <days> days`.

## Examples
| Invoice date | Terms | Due date |
|---|---|---|
| 2028-02-20 | 10 | 2028-03-01 |
| 2026-03-10 | (none) | 2026-04-09 |
| 2026-03-10 | 4 | 2026-03-14 (Saturday, kept) |

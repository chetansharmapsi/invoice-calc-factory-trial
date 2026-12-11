Status: Draft — NOT groomed. Blocked on three functional questions (see Open questions).

## Epic
Standalone.

## Purpose
Every invoice needs a "pay by" date, but each customer system works it out its own way and they
disagree. This feature adds one function to the library that gives the due date from the invoice
date and the payment terms, so every invoice shows the same date. It serves the developers of the
billing tools; the people affected by a wrong date are the customers who receive the invoices.

Source: ticket #28 ("Why"). Classified as a small enhancement: one new function, no change to
existing behaviour. Product-capabilities and roadmap reads skipped; the board is not available in
this unattended run, so the related-story check was not done.

## Scope
- New file `src/due-date.js` exporting `dueDate(invoiceDate, termsDays)`.
- New test file for it under `test/`.
- New domain document `docs/domain/payment-terms.md` recording the agreed rule (written once the open questions are answered).

What this does NOT include:
- Any change to `calculateInvoice`, `formatInvoiceSummary`, or any existing file under `src/` (including `src/index.js`). Callers import from `src/due-date.js` directly.
- Any change to `docs/domain/pricing-rules.md`.
- The due date in the result of `calculateInvoice` or in the text summary.

## Scenarios in scope
Confirmed by the ticket's "What we want" list:
1. A developer passes a valid date and terms and gets the due date (including month ends and leap years).
2. A developer passes terms of 0 and gets the invoice date back.
3. A developer omits `termsDays` and gets a due date using the default terms.
4. A developer passes an invalid invoice date and gets an error.
5. A developer passes invalid terms and gets an error.
6. The due date falls on a Saturday or Sunday (behaviour pending — see Open questions).

## Consumer check
- Signal: `dueDate` (new function)
- Classification: New — no existing code reads or derives a due date; `src/` has no match, and no existing reading changes.
- Override: none

## User stories / use cases
- As a billing-tool developer, I want one `dueDate` function, so that every invoice shows the same pay-by date.
- As a developer, I want bad dates or terms refused with a clear error, so that a wrong date never reaches a customer.
- As a developer, I want to omit the terms and get the standard default, so that I do not repeat it in every tool.

## Functional requirements
1. REQ-1 (Scenario 1): `dueDate(invoiceDate, termsDays)` takes `invoiceDate` as text `YYYY-MM-DD` and returns the date `termsDays` calendar days later, as text `YYYY-MM-DD`.
2. REQ-2 (Scenario 1): Month ends, year ends and leap years are handled correctly.
3. REQ-3 (Scenario 1): Dates are plain calendar dates; no time of day and no time zone is used, so the result does not depend on where the code runs.
4. REQ-4 (Scenario 2): `termsDays` of 0 returns the invoice date.
5. REQ-5 (Scenario 3): When `termsDays` is not given, the default number of days is used (value pending).
6. REQ-6 (Scenario 4): An `invoiceDate` that is not a real date in the form `YYYY-MM-DD` (e.g. `"2026-02-30"`, `"10/03/2026"`, `""`, a number) throws an `Error` with the message `Invalid invoice date: <value>`.
7. REQ-7 (Scenario 5): A `termsDays` that is given but is not a whole number of 0 or more throws an `Error` with the message `Invalid payment terms: <value>`.
8. REQ-8 (Scenario 6): Weekend due dates behave as decided (pending).
9. REQ-9 (Scenario 5): A largest allowed `termsDays`, if any, is refused with `Invalid payment terms: <value>` (pending).
10. REQ-10: The agreed rule is written in `docs/domain/payment-terms.md`.

## Non-functional requirements
- Node.js 18+, CommonJS, no dependencies.
- Nothing that exists today changes; no existing file under `src/` is edited.
- Invalid input always throws; never a partial or default result for bad input.

## Context
- Other tickets are currently changing `calculateInvoice` and the summary, hence the strict separation.
- Board not consulted (no board access in this run); no concept map exists.
- Whether `termsDays` omitted vs `undefined` vs `null` counts as "not given" is a design detail for `/design`.

## Out of scope
- Public holidays.
- Putting the due date into the `calculateInvoice` result or the text summary.
- Late payment fees or reminders.
- Exporting `dueDate` from `src/index.js` (would edit an existing file).

## Open questions
- [ ] Functional gap: how many days are used when `termsDays` is not given? — owner: billing team
- [ ] Functional gap: when the due date falls on a Saturday or Sunday, keep it or move it to the next Monday? — owner: billing team
- [ ] Functional gap: is there a largest allowed `termsDays`, and what is it? — owner: billing team

## Acceptance criteria
- AC-1 (Scenario 1): `dueDate("2028-02-20", 10)` returns `"2028-03-01"`.
- AC-2 (Scenario 1): `dueDate("2026-12-25", 10)` returns `"2027-01-04"`; `dueDate("2026-01-31", 30)` returns `"2026-03-02"`.
- AC-3 (Scenario 2): `dueDate("2026-03-10", 0)` returns `"2026-03-10"`.
- AC-4 (Scenario 3): `dueDate("2026-03-10")` returns the date that is the agreed default number of days later (pending).
- AC-5 (Scenario 4): `"2026-02-30"`, `"10/03/2026"`, `""` and `20260310` each throw `Invalid invoice date: <value>`.
- AC-6 (Scenario 5): `-1`, `1.5`, `"30"`, `NaN` each throw `Invalid payment terms: <value>`.
- AC-7 (Scenario 6): A due date on a Saturday/Sunday is returned as decided (pending).
- AC-8: Result is identical under different `TZ` settings.
- AC-9: `docs/domain/payment-terms.md` exists and states the rule; `pricing-rules.md` and existing `src/` files are unchanged.

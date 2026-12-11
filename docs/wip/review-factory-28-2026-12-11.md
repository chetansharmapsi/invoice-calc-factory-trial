## Review: #28 Work out the payment due date
Date: 2026-12-11
Related issue: #28

## Summary
Approve. `dueDate` matches the ticket and the answers in decisions-log (default 30, weekends kept, max 365). Only new files were added; no existing `src/` file changed. All 40 tests pass.

## Findings
### Blocking
None.
### Non-blocking
- The "Due date out of range" error (past year 9999) is not in the ticket. It is documented in payment-terms.md and tested.

## Requirements coverage
- [x] All functional requirements addressed and tested
- [x] pricing-rules.md untouched

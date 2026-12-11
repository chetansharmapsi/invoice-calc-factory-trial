## Review: Add the Netherlands as a tax region
Date: 2026-12-11
Related issue: #21

## Summary
Approve. One rate added in `src/tax.js`, one row in `docs/domain/pricing-rules.md`, three tests. All 33 tests pass.

## Findings
### Blocking
None.
### Non-blocking
None.
### Positive observations
- Minimal diff; exact-match region lookup unchanged; ticket example (tax 2100, total 12098) and `nl` / ` NL ` refusals are tested.

## Architecture conformance
- `docs/architecture/` does not exist; no constraints or ADRs to check. No new dependencies; layout respected.

## Requirements coverage
- All requirements in the ticket are covered; the domain doc has exactly one new row.

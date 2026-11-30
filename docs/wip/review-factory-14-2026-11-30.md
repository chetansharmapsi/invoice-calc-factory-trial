## Review: Add a text summary of an invoice
Date: 2026-11-30
Related issue: #14

## Summary
Approve. Implementation matches REQ-1..6 and AC-1..5; 26/26 tests pass.

## Findings
### Blocking
- none
### Non-blocking
- Negative discountCents is accepted (no discount line shown); out of scope per REQ-5.
### Positive observations
- Minimal, uses formatCents only, tests cover every AC plus end to end.

## Architecture conformance
- docs/architecture absent; no ADRs; no new dependencies; layout follows CLAUDE.md.

## Sign-off
- [x] All blocking findings resolved

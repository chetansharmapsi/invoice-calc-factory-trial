## 2026-12-11 — questions from stage groom

1. Is an input `currency` of `null` or `undefined` treated as missing (result `currency: null`), or refused with `Unknown currency: null`?
2. What should `formatInvoiceSummary` do when a hand-built result has a `currency` that is present but not one of the four codes (e.g. `JPY`)?

**chetansharmapsi** (2026-12-11T03:29:02Z):

> 1. Treat null and undefined as missing.
> 2. Throw `Not a calculated invoice`.


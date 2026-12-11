'use strict';
const { roundCents } = require('./money');

// Tax rates by customer region, in percent. See docs/domain/pricing-rules.md.
const RATES = { IN: 18, UK: 20, US: 0, DE: 19, ES: 21, NL: 21 };

/** Tax rate in percent for a region. Unknown regions are an error, never zero. */
function taxRateFor(region) {
  if (!Object.prototype.hasOwnProperty.call(RATES, region)) {
    throw new Error(`Unknown tax region: ${region}`);
  }
  return RATES[region];
}

/** Tax in cents on a net amount for a region. */
function taxFor(netCents, region) {
  return roundCents((netCents * taxRateFor(region)) / 100);
}

module.exports = { taxFor, taxRateFor, RATES };

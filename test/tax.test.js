'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateInvoice } = require('../src/index');
const { taxFor } = require('../src/tax');

test('DE is accepted at 19%', () => {
  assert.equal(taxFor(10000, 'DE'), 1900);
});

test('invoice of 10000 cents for DE has tax 1900 and total 11900', () => {
  const r = calculateInvoice({ region: 'DE', lines: [{ description: 'Widget', quantity: 1, unitPriceCents: 10000 }] });
  assert.equal(r.subtotalCents, 10000);
  assert.equal(r.taxCents, 1900);
  assert.equal(r.totalCents, 11900);
});

test('regions not in the table are refused, including lowercase de', () => {
  assert.throws(() => taxFor(10000, 'FR'), { message: 'Unknown tax region: FR' });
  assert.throws(() => taxFor(10000, 'de'), { message: 'Unknown tax region: de' });
});

test('IN, UK and US rates are unchanged', () => {
  assert.equal(taxFor(10000, 'IN'), 1800);
  assert.equal(taxFor(10000, 'UK'), 2000);
  assert.equal(taxFor(10000, 'US'), 0);
});

test('ES is accepted at 21%', () => {
  assert.equal(taxFor(10000, 'ES'), 2100);
});

test('invoice of 10000 cents for ES has tax 2100 and total 12100', () => {
  const r = calculateInvoice({ region: 'ES', lines: [{ description: 'Widget', quantity: 1, unitPriceCents: 10000 }] });
  assert.equal(r.subtotalCents, 10000);
  assert.equal(r.taxCents, 2100);
  assert.equal(r.totalCents, 12100);
});

test('lowercase es is refused like any unknown region', () => {
  assert.throws(() => taxFor(10000, 'es'), { message: 'Unknown tax region: es' });
});

const { taxRateFor } = require('../src/tax');
const inv = (region) => ({ region, lines: [{ description: 'x', quantity: 1, unitPriceCents: 10000 }] });

test('result reports taxRatePercent for IN and US', () => {
  const r = calculateInvoice(inv('IN'));
  assert.equal(r.taxRatePercent, 18);
  assert.equal(typeof r.taxRatePercent, 'number');
  assert.equal(calculateInvoice(inv('US')).taxRatePercent, 0);
});

test('result reports taxRatePercent for UK, DE, ES', () => {
  assert.equal(calculateInvoice(inv('UK')).taxRatePercent, 20);
  assert.equal(calculateInvoice(inv('DE')).taxRatePercent, 19);
  assert.equal(calculateInvoice(inv('ES')).taxRatePercent, 21);
});

test('unknown region is still refused', () => {
  assert.throws(() => calculateInvoice(inv('FR')), { message: 'Unknown tax region: FR' });
  assert.throws(() => taxRateFor('FR'), { message: 'Unknown tax region: FR' });
});

test('existing result fields are unchanged', () => {
  const r = calculateInvoice(inv('IN'));
  assert.equal(r.subtotalCents, 10000);
  assert.equal(r.discountCents, 0);
  assert.equal(r.taxCents, 1800);
  assert.equal(r.totalCents, 11800);
  assert.deepEqual(r.lines, [{ description: 'x', totalCents: 10000 }]);
  assert.deepEqual(Object.keys(r).sort(), ['discountCents', 'lines', 'subtotalCents', 'taxCents', 'taxRatePercent', 'totalCents']);
});

test('NL is accepted at 21%', () => {
  assert.equal(require('../src/tax').taxRateFor('NL'), 21);
});

test('NL invoice of 2 x 4999 has tax 2100 and total 12098', () => {
  const r = calculateInvoice({ region: 'NL', lines: [{ description: 'x', quantity: 2, unitPriceCents: 4999 }] });
  assert.equal(r.subtotalCents, 9998);
  assert.equal(r.discountCents, 0);
  assert.equal(r.taxCents, 2100);
  assert.equal(r.totalCents, 12098);
  assert.equal(r.taxRatePercent, 21);
});

test('nl and " NL " are refused as unknown regions', () => {
  assert.throws(() => taxFor(10000, 'nl'), { message: 'Unknown tax region: nl' });
  assert.throws(() => taxFor(10000, ' NL '), { message: 'Unknown tax region:  NL ' });
});

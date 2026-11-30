'use strict';
const test = require('node:test');
const assert = require('node:assert');
const api = require('../src/index.js');
const { formatInvoiceSummary, calculateInvoice } = api;

test('no discount: three lines', () => {
  assert.strictEqual(
    formatInvoiceSummary({ subtotalCents: 10000, discountCents: 0, taxCents: 1800, totalCents: 11800 }),
    'Subtotal: 100.00\nTax: 18.00\nTotal: 118.00'
  );
});

test('discount line comes second', () => {
  const out = formatInvoiceSummary({ subtotalCents: 200000, discountCents: 20000, taxCents: 32400, totalCents: 212400 });
  const lines = out.split('\n');
  assert.strictEqual(lines.length, 4);
  assert.strictEqual(lines[1], 'Discount: -200.00');
  assert.ok(!out.endsWith('\n'));
});

test('throws on non-invoices', () => {
  const ok = { subtotalCents: 1, discountCents: 0, taxCents: 0, totalCents: 1 };
  for (const bad of [undefined, null, {}, { ...ok, taxCents: '0' }, { ...ok, totalCents: 1.5 }, { ...ok, subtotalCents: NaN }]) {
    assert.throws(() => formatInvoiceSummary(bad), { message: 'Not a calculated invoice' });
  }
});

test('exported from index', () => {
  assert.strictEqual(typeof api.formatInvoiceSummary, 'function');
});

test('end to end with a discounted invoice', () => {
  const r = calculateInvoice({ region: 'DE', lines: [{ description: 'x', quantity: 1, unitPriceCents: 200000 }] });
  const lines = formatInvoiceSummary(r).split('\n');
  assert.ok(r.discountCents > 0);
  assert.strictEqual(lines[1], `Discount: -${api.formatCents(r.discountCents)}`);
  assert.strictEqual(lines[3], `Total: ${api.formatCents(r.totalCents)}`);
});

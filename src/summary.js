'use strict';
const { formatCents } = require('./money');

const FIELDS = ['subtotalCents', 'discountCents', 'taxCents', 'totalCents'];

/**
 * Turn a calculated invoice into a short text summary.
 * @param {{subtotalCents: number, discountCents: number, taxCents: number, totalCents: number}} result
 *   The object returned by calculateInvoice.
 * @returns {string} Lines separated by "\n", no trailing newline.
 */
function formatInvoiceSummary(result) {
  if (!result || typeof result !== 'object' || !FIELDS.every((f) => Number.isInteger(result[f]))) {
    throw new Error('Not a calculated invoice');
  }
  const lines = [`Subtotal: ${formatCents(result.subtotalCents)}`];
  if (result.discountCents > 0) lines.push(`Discount: -${formatCents(result.discountCents)}`);
  lines.push(`Tax: ${formatCents(result.taxCents)}`, `Total: ${formatCents(result.totalCents)}`);
  return lines.join('\n');
}

module.exports = { formatInvoiceSummary };

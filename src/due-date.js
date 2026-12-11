"use strict";

const DEFAULT_TERMS_DAYS = 30;
const MAX_TERMS_DAYS = 365;

function pad(n, width) {
  return String(n).padStart(width, "0");
}

function format(d) {
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1, 2)}-${pad(d.getUTCDate(), 2)}`;
}

function parseDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`Invalid invoice date: ${String(value)}`);
  }
  const d = new Date(0);
  d.setUTCFullYear(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
  if (format(d) !== value) {
    throw new Error(`Invalid invoice date: ${String(value)}`);
  }
  return d;
}

function dueDate(invoiceDate, termsDays) {
  const d = parseDate(invoiceDate);
  let days = DEFAULT_TERMS_DAYS;
  if (termsDays !== undefined) {
    if (!Number.isInteger(termsDays) || termsDays < 0 || termsDays > MAX_TERMS_DAYS) {
      throw new Error(`Invalid payment terms: ${String(termsDays)}`);
    }
    days = termsDays;
  }
  d.setUTCDate(d.getUTCDate() + days);
  const year = d.getUTCFullYear();
  if (year > 9999) {
    throw new Error(`Due date out of range: ${invoiceDate} + ${days} days`);
  }
  return format(d);
}

module.exports = { dueDate };

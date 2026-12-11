"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { dueDate } = require("../src/due-date");

test("adds days across month ends, year ends and leap years", () => {
  assert.strictEqual(dueDate("2028-02-20", 10), "2028-03-01");
  assert.strictEqual(dueDate("2026-12-25", 10), "2027-01-04");
  assert.strictEqual(dueDate("2026-01-31", 30), "2026-03-02");
  assert.strictEqual(dueDate("2028-02-29", 365), "2029-02-28");
});

test("zero terms returns the invoice date", () => {
  assert.strictEqual(dueDate("2026-03-10", 0), "2026-03-10");
});

test("omitted terms use the 30 day default", () => {
  assert.strictEqual(dueDate("2026-03-10"), "2026-04-09");
  assert.strictEqual(dueDate("2026-03-10", undefined), "2026-04-09");
});

test("invalid invoice dates throw", () => {
  for (const v of ["2026-02-30", "10/03/2026", "", 20260310, "2026-13-01", "2026-00-10", null, undefined]) {
    assert.throws(() => dueDate(v, 10), { message: `Invalid invoice date: ${String(v)}` });
  }
});

test("invalid terms throw", () => {
  for (const v of [-1, 1.5, "30", NaN, null, Infinity]) {
    assert.throws(() => dueDate("2026-03-10", v), { message: `Invalid payment terms: ${String(v)}` });
  }
});

test("invoice date error wins when both are bad", () => {
  assert.throws(() => dueDate("bad", -1), { message: "Invalid invoice date: bad" });
});

test("weekend due dates are unchanged", () => {
  assert.strictEqual(dueDate("2026-03-10", 4), "2026-03-14");
  assert.strictEqual(dueDate("2026-03-10", 5), "2026-03-15");
});

test("365 is accepted, 366 is refused", () => {
  assert.strictEqual(dueDate("2026-03-10", 365), "2027-03-10");
  assert.throws(() => dueDate("2026-03-10", 366), { message: "Invalid payment terms: 366" });
});

test("result beyond year 9999 throws", () => {
  assert.throws(() => dueDate("9999-12-31", 1), /Due date out of range/);
});

test("result does not depend on TZ", () => {
  const code = `const {dueDate}=require(${JSON.stringify(path.join(__dirname, "../src/due-date"))});` +
    `console.log(dueDate("2026-03-08",1), dueDate("2026-11-01",30), dueDate("2028-02-20",10))`;
  const outs = ["Pacific/Auckland", "America/Los_Angeles", "UTC"].map((TZ) =>
    execFileSync(process.execPath, ["-e", code], { env: { TZ }, encoding: "utf8" }));
  assert.strictEqual(new Set(outs).size, 1);
});

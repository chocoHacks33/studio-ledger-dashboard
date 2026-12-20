const test = require("node:test");
const assert = require("node:assert/strict");
const { duePeriod } = require("../app.js");

test("Derive the reporting period from invoice dates", () => {
  const jan = { dueDate: "2027-01-08" };
  assert.equal(duePeriod([]), "No due dates");
  assert.equal(duePeriod([jan]), "Jan 2027");
  assert.equal(duePeriod([jan, { dueDate: "2026-11-01" }]), "Nov 2026 – Jan 2027");
});

const test = require("node:test");
const assert = require("node:assert/strict");
const { isOverdue } = require("../app.js");

test("Respect the full invoice due day", () => {
  const invoice = { amount: 100, paid: 40, dueDate: "2026-12-31", status: "Sent" };
  const tomorrow = new Date(2027, 0, 1);
  assert.equal(isOverdue(invoice, new Date(2026, 11, 31, 23, 59)), false);
  assert.equal(isOverdue(invoice, tomorrow), true);
  assert.equal(isOverdue({ ...invoice, status: "Draft" }, tomorrow), false);
});

const test = require("node:test");
const assert = require("node:assert/strict");
const { largestBalance } = require("../app.js");

test("Identify the largest unpaid issued invoice", () => {
  const row = { id: "A", amount: 120, paid: 90 };
  assert.equal(largestBalance([{ ...row, paid: 120 }]), "No open issued invoices");
  assert.match(largestBalance([row, { ...row, paid: 0, status: "Draft" },
    { ...row, id: "B", paid: 70 }]), /B .*50/);
});

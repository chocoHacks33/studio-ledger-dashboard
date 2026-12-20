const test = require("node:test");
const assert = require("node:assert/strict");
const { draftValue } = require("../app.js");

test("Expose draft value in the ledger total", () => {
  const draft = { status: "Draft", amount: 35 };
  assert.equal(draftValue([]), 0);
  assert.equal(draftValue([draft, draft, { status: "Sent", amount: 80 }]), 70);
});

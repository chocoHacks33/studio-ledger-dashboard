const test = require("node:test");
const assert = require("node:assert/strict");
const { renderDashboard, invoiceData } = require("../app.js");

test("Give an empty invoice table a clear state", () => {
  const nodes = {};
  global.document = { querySelector: key => nodes[key] ??= {} };
  try {
    renderDashboard([]);
    assert.match(nodes["#invoice-rows"].innerHTML, /colspan="5">No invoices/);
    renderDashboard([invoiceData[0]]);
    assert.equal(nodes["#invoice-count"].textContent, "1 invoice");
    assert.doesNotMatch(nodes["#invoice-rows"].innerHTML, /No invoices/);
  } finally {
    delete global.document;
  }
});

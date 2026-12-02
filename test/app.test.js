const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  invoiceData,
  formatCurrency,
  isOverdue,
  summarizeInvoices,
  escapeHtml,
  statusFor,
  printLedger
} = require("../app.js");

test("print action delegates to the browser print dialog", () => {
  const previousWindow = global.window;
  let printCalls = 0;
  global.window = { print: () => { printCalls += 1; } };

  try {
    printLedger();
    assert.equal(printCalls, 1);
  } finally {
    global.window = previousWindow;
  }
});

test("summarizes billed, collected, and outstanding values", () => {
  const summary = summarizeInvoices(invoiceData, new Date("2026-11-30T12:00:00"));
  assert.deepEqual(summary, {
    billed: 27800,
    collected: 9400,
    outstanding: 18400,
    overdue: 2600
  });
});

test("only unpaid balances past their due date are overdue", () => {
  assert.equal(isOverdue(invoiceData[0], new Date("2026-11-30T12:00:00")), false);
  assert.equal(isOverdue(invoiceData[1], new Date("2026-11-30T12:00:00")), true);
  assert.equal(isOverdue(invoiceData[2], new Date("2026-11-30T12:00:00")), false);
});

test("an empty ledger returns zero totals", () => {
  assert.deepEqual(summarizeInvoices([]), { billed: 0, collected: 0, outstanding: 0, overdue: 0 });
});

test("currency uses Singapore dollars without unnecessary decimals", () => {
  assert.match(formatCurrency(2400), /\$2,400/);
});

test("user-facing text is escaped before it reaches table markup", () => {
  assert.equal(escapeHtml('<Studio & "Co">'), "&lt;Studio &amp; &quot;Co&quot;&gt;");
});

test("overdue presentation overrides the stored sent state", () => {
  const invoice = { amount: 500, paid: 0, dueDate: "2026-11-01", status: "Sent" };
  assert.equal(statusFor(invoice, new Date("2026-11-30T12:00:00")), "Overdue");
});

test("page includes the summary and labelled invoice table hooks", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="billed-total"/);
  assert.match(html, /id="invoice-rows"/);
  assert.match(html, /<caption class="sr-only">/);
  assert.match(html, /id="print-ledger"/);
});

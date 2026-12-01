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
  normalizeRevenueTarget,
  revenueTargetProgress,
  loadRevenueTarget,
  saveRevenueTarget,
  REVENUE_TARGET_KEY,
  DEFAULT_REVENUE_TARGET
} = require("../app.js");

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

test("revenue target progress is capped and invalid targets fall back safely", () => {
  assert.equal(revenueTargetProgress(15000, 30000), 50);
  assert.equal(revenueTargetProgress(35000, 30000), 100);
  assert.equal(normalizeRevenueTarget("not-a-number"), DEFAULT_REVENUE_TARGET);
});

test("revenue targets load and save through the supplied storage", () => {
  const values = new Map([[REVENUE_TARGET_KEY, "42000"]]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  assert.equal(loadRevenueTarget(storage), 42000);
  assert.equal(saveRevenueTarget(storage, "36500"), 36500);
  assert.equal(values.get(REVENUE_TARGET_KEY), "36500");
});

test("page includes the summary and labelled invoice table hooks", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="billed-total"/);
  assert.match(html, /id="invoice-rows"/);
  assert.match(html, /id="target-progress"/);
  assert.match(html, /<caption class="sr-only">/);
});

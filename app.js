const invoiceData = Object.freeze([
  { id: "INV-104", client: "Juniper Labs", project: "Brand refresh", dueDate: "2026-11-05", amount: 6800, paid: 6800, status: "Paid" },
  { id: "INV-105", client: "Northstar Cafe", project: "Website build", dueDate: "2026-11-18", amount: 5200, paid: 2600, status: "Part paid" },
  { id: "INV-106", client: "Luma House", project: "Winter campaign", dueDate: "2026-12-04", amount: 4100, paid: 0, status: "Sent" },
  { id: "INV-107", client: "Juniper Labs", project: "Design retainer", dueDate: "2026-12-12", amount: 2400, paid: 0, status: "Sent" },
  { id: "INV-108", client: "Northstar Cafe", project: "Product photography", dueDate: "2026-12-19", amount: 1800, paid: 0, status: "Draft" },
  { id: "INV-109", client: "Harbor Arts", project: "New season identity", dueDate: "2027-01-08", amount: 7500, paid: 0, status: "Draft" }
]);

function formatCurrency(value) {
  return new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency: "SGD",
    maximumFractionDigits: 0
  }).format(value);
}

function localDate(dateString) {
  return new Date(`${dateString}T00:00:00`);
}

function isOverdue(invoice, today = new Date()) {
  return invoice.amount > invoice.paid && localDate(invoice.dueDate) < today;
}

function summarizeInvoices(invoices, today = new Date()) {
  return invoices.reduce((summary, invoice) => {
    const balance = Math.max(invoice.amount - invoice.paid, 0);
    summary.billed += invoice.amount;
    summary.collected += invoice.paid;
    summary.outstanding += balance;
    if (isOverdue(invoice, today)) summary.overdue += balance;
    return summary;
  }, { billed: 0, collected: 0, outstanding: 0, overdue: 0 });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function statusFor(invoice, today) {
  return isOverdue(invoice, today) ? "Overdue" : invoice.status;
}

function filterInvoices(invoices, query, today = new Date()) {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (!normalizedQuery) return [...invoices];

  return invoices.filter((invoice) =>
    [invoice.id, invoice.client, invoice.project, statusFor(invoice, today)]
      .some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
  );
}

function renderInvoiceRows(invoices, today) {
  document.querySelector("#invoice-count").textContent = `${invoices.length} ${invoices.length === 1 ? "invoice" : "invoices"}`;
  document.querySelector("#invoice-rows").innerHTML = invoices.length
    ? invoices.map((invoice) => {
      const status = statusFor(invoice, today);
      const statusClass = status.toLowerCase().replaceAll(" ", "-");
      const balance = Math.max(invoice.amount - invoice.paid, 0);
      return `
        <tr>
          <td><strong>${escapeHtml(invoice.id)}</strong></td>
          <td>
            <span class="client">${escapeHtml(invoice.client)}</span>
            <span class="project">${escapeHtml(invoice.project)}</span>
          </td>
          <td><time class="due-date" datetime="${invoice.dueDate}">${localDate(invoice.dueDate).toLocaleDateString("en-SG", { day: "numeric", month: "short" })}</time></td>
          <td><span class="status status--${statusClass}">${status}</span></td>
          <td class="number">${formatCurrency(balance)}</td>
        </tr>`;
    }).join("")
    : '<tr><td class="empty-state" colspan="5">No invoices match that search.</td></tr>';
}

function renderDashboard(invoices = invoiceData, today = new Date()) {
  const summary = summarizeInvoices(invoices, today);
  const collectionRate = summary.billed === 0 ? 0 : Math.round((summary.collected / summary.billed) * 100);

  document.querySelector("#billed-total").textContent = formatCurrency(summary.billed);
  document.querySelector("#collected-total").textContent = formatCurrency(summary.collected);
  document.querySelector("#outstanding-total").textContent = formatCurrency(summary.outstanding);
  document.querySelector("#overdue-total").textContent = formatCurrency(summary.overdue);
  document.querySelector("#collection-note").textContent = `${collectionRate}% of billed revenue`;
  renderInvoiceRows(invoices, today);
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const today = new Date();
    renderDashboard(invoiceData, today);
    document.querySelector("#invoice-search").addEventListener("input", (event) => {
      renderInvoiceRows(filterInvoices(invoiceData, event.target.value, today), today);
    });
  });
}

if (typeof module !== "undefined") {
  module.exports = {
    invoiceData,
    formatCurrency,
    isOverdue,
    summarizeInvoices,
    escapeHtml,
    statusFor,
    filterInvoices
  };
}

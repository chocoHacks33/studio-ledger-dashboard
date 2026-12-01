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

function summarizeClients(invoices) {
  const clients = new Map();
  invoices.forEach((invoice) => {
    const current = clients.get(invoice.client) ?? { client: invoice.client, billed: 0, collected: 0, outstanding: 0 };
    current.billed += invoice.amount;
    current.collected += invoice.paid;
    current.outstanding += Math.max(invoice.amount - invoice.paid, 0);
    clients.set(invoice.client, current);
  });
  return [...clients.values()]
    .sort((first, second) => second.billed - first.billed || first.client.localeCompare(second.client));
}

function billedShare(billed, totalBilled) {
  return totalBilled === 0 ? 0 : Math.round((billed / totalBilled) * 100);
}

function renderClientInsights(invoices = invoiceData) {
  const clients = summarizeClients(invoices);
  const totalBilled = clients.reduce((total, client) => total + client.billed, 0);
  const topClient = clients[0];
  document.querySelector("#top-client-summary").textContent = topClient
    ? `${topClient.client} is the largest client at ${billedShare(topClient.billed, totalBilled)}% of billed revenue.`
    : "No client revenue is available yet.";
  document.querySelector("#client-breakdown").innerHTML = clients.map((client) => {
    const share = billedShare(client.billed, totalBilled);
    return `
      <li>
        <span>
          <strong>${escapeHtml(client.client)}</strong>
          <small>${formatCurrency(client.billed)} billed · ${formatCurrency(client.outstanding)} open</small>
        </span>
        <span class="share">
          <span aria-hidden="true" style="--share: ${share}%"></span>
          <span>${share}%</span>
        </span>
      </li>`;
  }).join("");
}

function renderDashboard(invoices = invoiceData, today = new Date()) {
  const summary = summarizeInvoices(invoices, today);
  const collectionRate = summary.billed === 0 ? 0 : Math.round((summary.collected / summary.billed) * 100);

  document.querySelector("#billed-total").textContent = formatCurrency(summary.billed);
  document.querySelector("#collected-total").textContent = formatCurrency(summary.collected);
  document.querySelector("#outstanding-total").textContent = formatCurrency(summary.outstanding);
  document.querySelector("#overdue-total").textContent = formatCurrency(summary.overdue);
  document.querySelector("#collection-note").textContent = `${collectionRate}% of billed revenue`;
  document.querySelector("#invoice-count").textContent = `${invoices.length} invoices`;

  document.querySelector("#invoice-rows").innerHTML = invoices.map((invoice) => {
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
  }).join("");
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    renderDashboard();
    renderClientInsights();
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
    summarizeClients,
    billedShare
  };
}

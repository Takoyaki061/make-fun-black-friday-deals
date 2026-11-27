// Small formatting helpers, one job each, shared by the views.

// $1,399.99 — cents shown only when the price is not a whole dollar.
export function usd(n) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

// Whole-number percent off, from the two prices (never from a stated %).
export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

// Dollars saved, whole dollars.
export function saved(d) {
  return Math.round(d.was - d.price);
}

// "27 Nov 2026, 07:30 UTC" — the moment this agent read the price.
export function checkedAt(iso) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${d.getUTCFullYear()}, ${hh}:${mm} UTC`;
}

// Escape anything that came from the data before it goes into the page.
export function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

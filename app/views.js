// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. The list is a dense table of deals: one row
// per deal with its product, store, sale price, usual price, discount,
// verdict pill, check time and store link, so a shopper (and a screenshot)
// can compare at a glance. A "Top picks today" strip puts the three best
// deals above the table, so the best deal is the first thing a shopper sees.
// The detail page adds the verdict evidence, the cross-store comparison and
// the source. On a phone the table reflows into one card per deal (see
// style.css), using the data-label attributes set here.

import { CATEGORIES, VERDICTS, deals } from "./deals.js";
import { applyFilters, categoryCounts, stores } from "./filters.js";
import { checkedAt, escape, percentOff, saved, usd } from "./format.js";

function verdictPill(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

function alsoAtLine(d) {
  if (!d.alsoAt || d.alsoAt.length === 0) return "";
  const parts = d.alsoAt.map((a) => `${escape(a.store)} ${usd(a.price)}`).join(" · ");
  return `<span class="also">Also at ${parts}</span>`;
}

// The three best deals by the default sort, for the top-picks strip.
export function topPicks() {
  return applyFilters(deals, { q: "", cat: "All", store: "All", minOff: "0", sort: "verdict" }).slice(0, 3);
}

export function dealRow(d) {
  return `<tr>
  <td class="product" data-label="Product"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>${alsoAtLine(d)}</td>
  <td class="store" data-label="Store">${escape(d.store)}</td>
  <td class="price" data-label="Price">${usd(d.price)} <s>${usd(d.was)}</s></td>
  <td class="pct" data-label="Discount"><span class="pct-chip">-${percentOff(d)}%</span><span class="save">save ${usd(saved(d))}</span></td>
  <td data-label="Verdict">${verdictPill(d)}</td>
  <td class="checked" data-label="Checked">${checkedAt(d.checked)}</td>
  <td class="go" data-label="Store link"><a href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &rarr;</a></td>
</tr>`;
}

export function listPage(f) {
  const shown = applyFilters(deals, f);
  const counts = categoryCounts(deals);
  const chips = ["All", ...CATEGORIES]
    .map((c) => {
      const n = c === "All" ? deals.length : counts[c] ?? 0;
      const on = (f.cat ?? "All") === c;
      return `<button type="button" class="chip${on ? " on" : ""}" data-cat="${escape(c)}">${escape(c)} <b>${n}</b></button>`;
    })
    .join("");
  const storeOptions = ["All", ...stores(deals)]
    .map((s) => `<option${(f.store ?? "All") === s ? " selected" : ""}>${escape(s)}</option>`)
    .join("");
  const minOptions = [0, 25, 40, 50]
    .map((m) => `<option value="${m}"${Number(f.minOff ?? 0) === m ? " selected" : ""}>${m === 0 ? "Any discount" : `At least ${m}% off`}</option>`)
    .join("");
  const sortOptions = Object.entries({ verdict: "Best deal first", pct: "Biggest % off", saving: "Biggest $ saving", price: "Lowest price" })
    .map(([k, label]) => `<option value="${k}"${(f.sort ?? "verdict") === k ? " selected" : ""}>${label}</option>`)
    .join("");
  const rows = shown.length === 0 ? `<tr><td colspan="7" class="empty">No deal matches these filters. Try clearing the search or lowering the discount.</td></tr>` : shown.map(dealRow).join("");
  const lowest = deals.filter((d) => d.verdict === "lowest").length;
  const totalSaved = Math.round(deals.reduce((s, d) => s + (d.was - d.price), 0));
  const picks = topPicks()
    .map(
      (d) => `<a class="pick" href="#/deal/${encodeURIComponent(d.id)}"><span class="pick-name">${escape(d.title)}</span><span class="pick-price">${usd(d.price)} <s>${usd(d.was)}</s></span><span class="pct-chip">-${percentOff(d)}%</span>${verdictPill(d)}</a>`,
    )
    .join("");
  return `<section class="picks" aria-label="Top picks today"><span class="picks-label">Top picks today</span>${picks}</section>
<section class="filters" aria-label="Find a deal">
  <label class="search">Search <input type="search" id="q" value="${escape(f.q ?? "")}" placeholder="Try &ldquo;OLED&rdquo;, &ldquo;Dyson&rdquo;, &ldquo;headphones&rdquo;&hellip;"></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minOff">${minOptions}</select></label>
  <label>Sort <select id="sort">${sortOptions}</select></label>
</section>
<div class="chips" role="group" aria-label="Category">${chips}</div>
<p class="count" id="count">Showing <b>${shown.length}</b> of <b>${deals.length}</b> deals &middot; <b>${lowest}</b> at their lowest tracked price &middot; <b>${usd(totalSaved)}</b> total savings if you bought one of each</p>
<table class="deals">
  <thead><tr><th>Product</th><th>Store</th><th>Price</th><th>Discount</th><th>Verdict</th><th>Checked</th><th></th></tr></thead>
  <tbody id="rows">${rows}</tbody>
</table>
<p class="lede">Every price below was read at a named store on Black Friday itself, 27 Nov 2026, and each deal carries an honest verdict: a true low, a strong cut, a routine sale, or a discount that rests on a raised list price. Press <kbd>/</kbd> to search.</p>`;
}

export function dealPage(d) {
  const v = VERDICTS[d.verdict];
  const also =
    d.alsoAt && d.alsoAt.length
      ? `<h2>Same product, other stores</h2>
<table class="also-table"><thead><tr><th>Store</th><th>Price</th><th>Against this deal</th></tr></thead><tbody>
<tr class="best"><td>${escape(d.store)}</td><td>${usd(d.price)}</td><td>Lowest here</td></tr>
${d.alsoAt.map((a) => `<tr><td>${escape(a.store)}</td><td>${usd(a.price)}</td><td>${a.price > d.price ? `+${usd(a.price - d.price)} more` : a.price === d.price ? "Same price" : `${usd(d.price - a.price)} cheaper`}</td></tr>`).join("")}
</tbody></table>`
      : `<p class="note">We found this product at one store in our check; the price above is the one to beat.</p>`;
  return `<p><a href="#/">&larr; All ${deals.length} deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="deal-sub">${escape(d.store)} &middot; ${escape(d.category)}</p>
${also}
<div class="deal-card">
  <p class="big-price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="pct-chip big">-${percentOff(d)}%</span></p>
  <p class="save-line">You save ${usd(saved(d))} against the usual price.</p>
  <p>${verdictPill(d)}</p>
  <p class="evidence"><b>Why this verdict:</b> ${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" rel="noopener" target="_blank">Find it at ${escape(d.store)} &rarr;</a></p>
</div>
<p class="note">How we checked: the price was read at the store (or in a deals roundup naming the store) on Black Friday, 27 Nov 2026. The discount is computed from the two prices shown; the &ldquo;usual&rdquo; price is the one the store or roundup listed. Where a store raised its list price before the sale, the verdict says so instead of praising the percentage.</p>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}

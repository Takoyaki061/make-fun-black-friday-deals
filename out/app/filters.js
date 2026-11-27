// Filtering and sorting for the deal list. Pure functions over the deals:
// a query matches product, store or category; category and store filter;
// minOff keeps only deals at least that many percent off; sort orders the
// result. The default sort puts the honest best deals first: lowest-tracked
// prices first, then by discount, so the top of the page is the best deal,
// not just the biggest advertised percentage.

import { percentOff, saved } from "./format.js";

export const VERDICT_RANK = { lowest: 0, strong: 1, solid: 2, caution: 3 };

export const SORTS = {
  verdict: "Best deal first",
  pct: "Biggest % off",
  saving: "Biggest $ saving",
  price: "Lowest price",
};

export function applyFilters(all, f) {
  const q = (f.q ?? "").trim().toLowerCase();
  let out = all.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (f.cat && f.cat !== "All" && d.category !== f.cat) return false;
    if (f.store && f.store !== "All" && d.store !== f.store) return false;
    if (f.minOff && percentOff(d) < Number(f.minOff)) return false;
    return true;
  });
  const sort = f.sort ?? "verdict";
  const by = {
    verdict: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a),
    pct: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
  }[sort] ?? ((a, b) => 0);
  return [...out].sort(by);
}

// Counts per category over the full set, for the filter chips.
export function categoryCounts(all) {
  const counts = {};
  for (const d of all) counts[d.category] = (counts[d.category] ?? 0) + 1;
  return counts;
}

// Distinct stores, for the store filter.
export function stores(all) {
  return [...new Set(all.map((d) => d.store))].sort();
}

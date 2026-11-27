// Deal Lantern: a Black Friday deal finder. Static files, no network at run
// time: the deals live in deals.js, the filters in filters.js, the HTML in
// views.js. Hash routes carry the filter state, so a filtered view is a
// link: #/ shows all deals, #/?cat=TVs&minOff=40 shows TVs at least 40% off,
// #/deal/<id> shows one deal. window.__shotReady is false while a page
// renders and true once it is on screen, so a screenshot script knows when
// to capture. Keyboard: "/" focuses the search box, Escape clears it.

import { deals } from "./deals.js";
import { dealPage, listPage, missingPage, dealRow } from "./views.js";
import { applyFilters } from "./filters.js";

const app = document.getElementById("app");

function readFilters() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query ?? "");
  return {
    path,
    f: {
      q: params.get("q") ?? "",
      cat: params.get("cat") ?? "All",
      store: params.get("store") ?? "All",
      minOff: params.get("minOff") ?? "0",
      sort: params.get("sort") ?? "verdict",
    },
  };
}

function writeFilters(f) {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.cat && f.cat !== "All") params.set("cat", f.cat);
  if (f.store && f.store !== "All") params.set("store", f.store);
  if (f.minOff && f.minOff !== "0") params.set("minOff", f.minOff);
  if (f.sort && f.sort !== "verdict") params.set("sort", f.sort);
  const qs = params.toString();
  history.replaceState(null, "", `#/${qs ? `?${qs}` : ""}`);
}

function wireList(f) {
  const q = document.getElementById("q");
  const rows = document.getElementById("rows");
  const count = document.getElementById("count");
  const rerenderRows = () => {
    const shown = applyFilters(deals, f);
    rows.innerHTML = shown.length === 0
      ? `<tr><td colspan="7" class="empty">No deal matches these filters. Try clearing the search or lowering the discount.</td></tr>`
      : shown.map(dealRow).join("");
    const lowest = deals.filter((d) => d.verdict === "lowest").length;
    count.innerHTML = `Showing <b>${shown.length}</b> of <b>${deals.length}</b> deals &middot; <b>${lowest}</b> at their lowest tracked price`;
  };
  q.addEventListener("input", () => {
    f.q = q.value;
    writeFilters(f);
    rerenderRows();
  });
  q.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      q.value = "";
      f.q = "";
      writeFilters(f);
      rerenderRows();
      q.blur();
    }
  });
  for (const chip of document.querySelectorAll(".chip")) {
    chip.addEventListener("click", () => {
      f.cat = chip.dataset.cat;
      writeFilters(f);
      render();
    });
  }
  for (const [id, key] of [["store", "store"], ["minOff", "minOff"], ["sort", "sort"]]) {
    document.getElementById(id).addEventListener("change", (e) => {
      f[key] = e.target.value;
      writeFilters(f);
      rerenderRows();
    });
  }
}

function render() {
  window.__shotReady = false;
  const { path, f } = readFilters();
  const match = path.match(/^deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Lantern`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "Deal Lantern — Black Friday deals, checked today";
    app.innerHTML = listPage(f);
    wireList(f);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "SELECT") {
    e.preventDefault();
    document.getElementById("q")?.focus();
  }
});

window.addEventListener("hashchange", render);
render();

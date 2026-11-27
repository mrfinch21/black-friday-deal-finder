// main.js — boots DealHound. Hash routes only, so the site works from static
// files with no server-side routing:
//
//   #/              the deal list, with search and filters
//   #/deal/<id>     one deal, with its verdict and sources
//   #/cat/<name>    the list filtered to one category
//
// State lives in the filter controls; changing a control re-renders the grid
// in place without losing focus. window.__shotReady is false while a page
// renders and true once it is on screen, so a screenshot script knows when
// to capture.

import { deals, CHECKED_LABEL } from "./data.js";
import { discountOf, money, applyFilters, sortDeals } from "./filters.js";
import { listView, dealView, missingView, countLine, card } from "./views.js";

const app = document.getElementById("app");
const stats = document.getElementById("stats");

function renderStats() {
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const best = deals.reduce((a, b) => (discountOf(b) > discountOf(a) ? b : a), deals[0]);
  const total = deals.reduce((a, d) => a + (d.was - d.price), 0);
  stats.innerHTML = [
    `<span class="stat"><b>${deals.length}</b> deals checked</span>`,
    `<span class="stat"><b>${newLows}</b> new lows</span>`,
    `<span class="stat">Biggest cut <b>−${discountOf(best)}%</b> (${best.title})</span>`,
    `<span class="stat">Total savings <b>${money(total)}</b></span>`,
    `<span class="stat">Checked <b>${CHECKED_LABEL}</b></span>`,
  ].join("");
}

function readState() {
  const hash = location.hash || "#/";
  const state = { q: "", category: "", store: "", minOff: 0, verdict: "", sort: "discount" };
  const catMatch = hash.match(/^#\/cat\/(.+)$/);
  if (catMatch) state.category = decodeURIComponent(catMatch[1]);
  return state;
}

function emptyHtml() {
  return `<div class="empty"><p><b>No deals match.</b></p><p>Try a different search, or clear a filter — every deal is still on the board.</p></div>`;
}

function refreshGrid(state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort || "discount");
  const grid = document.getElementById("grid");
  grid.innerHTML = shown.length === 0 ? emptyHtml() : shown.map(card).join("");
  document.getElementById("countline").innerHTML = countLine(state);
  app.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", state.category === chip.dataset.cat ? "true" : "false");
  });
  const cat = document.getElementById("f-cat");
  if (cat) cat.value = state.category;
}

function renderList(state) {
  app.innerHTML = listView(state);
  document.getElementById("countline").innerHTML = countLine(state);
  const bind = (id, key, parse) => {
    const el = document.getElementById(id);
    const update = () => {
      state[key] = parse ? parse(el.value) : el.value;
      refreshGrid(state);
    };
    el.addEventListener("input", update);
    el.addEventListener("change", update);
  };
  bind("q", "q");
  bind("f-cat", "category");
  bind("f-store", "store");
  bind("f-off", "minOff", Number);
  bind("f-verdict", "verdict");
  bind("f-sort", "sort");
  app.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = state.category === chip.dataset.cat ? "" : chip.dataset.cat;
      refreshGrid(state);
    });
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | DealHound — Black Friday 2026`;
    app.innerHTML = found ? dealView(found) : missingView();
  } else {
    document.title = "DealHound — Black Friday 2026 deal finder";
    renderList(readState());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

renderStats();
window.addEventListener("hashchange", render);
render();

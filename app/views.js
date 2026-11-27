// views.js — renders the list, the deal cards and the deal detail page as
// HTML strings. No network, no templates from elsewhere: the markup is built
// from the deals in data.js only.

import { deals, VERDICTS, CATEGORIES, STORES, CHECKED_LABEL } from "./data.js";
import { discountOf, savingOf, money, applyFilters, sortDeals, topByDiscount } from "./filters.js";

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict ${deal.verdict}" title="${esc(v.note)}">${esc(v.label)}</span>`;
}

export function card(deal) {
  const off = discountOf(deal);
  return `<article class="card">
    <div class="meta"><span class="store">${esc(deal.store)}</span><span>${esc(deal.category)}</span></div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <div class="prices"><span class="sale">${money(deal.price)}</span><span class="was">${money(deal.was)}</span><span class="off">−${off}%</span></div>
    <div class="save">You save ${money(savingOf(deal))}</div>
    ${verdictChip(deal)}
    <p class="why">${esc(deal.why)}</p>
    ${deal.alsoAt ? `<p class="also">${esc(deal.alsoAt)}</p>` : ""}
    <p class="checked">Checked <b>${esc(CHECKED_LABEL)}</b> · ${esc(deal.source)}</p>
    <a class="visit" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
  </article>`;
}

export function topStrip() {
  const top = topByDiscount(deals, 3);
  const cards = top
    .map(
      (d, i) => `<a class="topcard" href="#/deal/${esc(d.id)}">
        <span class="rank">#${i + 1} biggest cut · −${discountOf(d)}%</span>
        <span class="t">${esc(d.title)}</span>
        <span class="p"><b>${money(d.price)}</b> <s>${money(d.was)}</s> at ${esc(d.store)} — save ${money(savingOf(d))}</span>
      </a>`,
    )
    .join("");
  return `<section class="topstrip"><h2>Biggest cuts today</h2><div class="topcards">${cards}</div></section>`;
}

export function filterBar(state) {
  const catOptions = [`<option value="">All categories</option>`]
    .concat(CATEGORIES.map((c) => `<option value="${esc(c)}"${state.category === c ? " selected" : ""}>${esc(c)}</option>`))
    .join("");
  const storeOptions = [`<option value="">All stores</option>`]
    .concat(STORES.map((s) => `<option value="${esc(s)}"${state.store === s ? " selected" : ""}>${esc(s)}</option>`))
    .join("");
  const offOptions = [0, 20, 30, 40, 50]
    .map((n) => `<option value="${n}"${Number(state.minOff) === n ? " selected" : ""}>${n === 0 ? "Any discount" : "At least " + n + "% off"}</option>`)
    .join("");
  const verdictOptions = [`<option value="">Any verdict</option>`]
    .concat(
      Object.entries(VERDICTS).map(
        ([k, v]) => `<option value="${k}"${state.verdict === k ? " selected" : ""}>${esc(v.label)}</option>`,
      ),
    )
    .join("");
  const sortOptions = [
    ["discount", "Biggest discount first"],
    ["new-low", "New lows first"],
    ["saving", "Biggest saving ($) first"],
    ["price-asc", "Lowest price first"],
    ["price-desc", "Highest price first"],
  ]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`)
    .join("");
  const chips = CATEGORIES.map(
    (c) => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${state.category === c ? "true" : "false"}">${esc(c)}</button>`,
  ).join("");
  return `<section class="filters" aria-label="Search and filter deals">
    <input type="search" id="q" placeholder="Search deals — try “airpods”, “tv” or “lego”…" value="${esc(state.q || "")}" aria-label="Search deals">
    <div class="filter-row">
      <select id="f-cat" aria-label="Category">${catOptions}</select>
      <select id="f-store" aria-label="Store">${storeOptions}</select>
      <select id="f-off" aria-label="Minimum discount">${offOptions}</select>
      <select id="f-verdict" aria-label="Verdict">${verdictOptions}</select>
      <select id="f-sort" aria-label="Sort order">${sortOptions}</select>
    </div>
    <div class="chips">${chips}</div>
    <p class="countline" id="countline"></p>
  </section>`;
}

export function listView(state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort || "discount");
  const body =
    shown.length === 0
      ? `<div class="empty"><p><b>No deals match.</b></p><p>Try a different search, or clear a filter — every deal is still on the board.</p></div>`
      : shown.map(card).join("");
  return `${topStrip()}${filterBar(state)}<div class="grid" id="grid">${body}</div>`;
}

export function countLine(state) {
  const shown = applyFilters(deals, state);
  const active = [state.q, state.category, state.store, state.verdict, Number(state.minOff) > 0 ? "off" : ""]
    .filter(Boolean).length;
  return `<b>${shown.length}</b> of ${deals.length} deals${active ? ` · ${active} filter${active > 1 ? "s" : ""} on` : " · no filters"} · total savings across the board <b>$${deals.reduce((a, d) => a + (d.was - d.price), 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}</b>`;
}

export function dealView(deal) {
  const off = discountOf(deal);
  const v = VERDICTS[deal.verdict];
  return `<article class="detail">
    <a class="back" href="#/">← All deals</a>
    <h2>${esc(deal.title)}</h2>
    <p class="sub">${esc(deal.store)} · ${esc(deal.category)}</p>
    <div class="big"><span class="sale">${money(deal.price)}</span><span class="was">${money(deal.was)}</span><span class="off">−${off}%</span><span class="save">You save ${money(savingOf(deal))}</span></div>
    ${verdictChip(deal)}
    <p class="why"><b>Is it really a deal?</b> ${esc(deal.why)} ${esc(v.note)}.</p>
    ${deal.alsoAt ? `<p class="also">${esc(deal.alsoAt)}</p>` : ""}
    <dl>
      <dt>Sale price</dt><dd>${money(deal.price)}</dd>
      <dt>Usual price</dt><dd>${money(deal.was)}</dd>
      <dt>Discount</dt><dd>${off}% — save ${money(savingOf(deal))}</dd>
      <dt>Store</dt><dd>${esc(deal.store)}</dd>
      <dt>Checked</dt><dd>${esc(CHECKED_LABEL)}</dd>
      <dt>Price read from</dt><dd>${esc(deal.source)}</dd>
    </dl>
    <a class="visit" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
  </article>`;
}

export function missingView() {
  return `<div class="empty"><p><b>That deal is not on the board.</b></p><p><a href="#/">Back to all deals</a></p></div>`;
}

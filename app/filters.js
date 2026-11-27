// filters.js — the deal finder's search, filter and sort. Pure functions over
// the deals array, so the list, the count line and the top-deals strip all
// agree on what "matching" means.

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingOf(deal) {
  return +(deal.was - deal.price).toFixed(2);
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\.00$/, "");
}

export function makeFilter(state) {
  const q = (state.q || "").trim().toLowerCase();
  const minOff = Number(state.minOff || 0);
  return (deal) => {
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (state.verdict && deal.verdict !== state.verdict) return false;
    if (discountOf(deal) < minOff) return false;
    if (q) {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  };
}

export function applyFilters(deals, state) {
  return deals.filter(makeFilter(state));
}

export function sortDeals(deals, sort) {
  const list = [...deals];
  if (sort === "saving") list.sort((a, b) => savingOf(b) - savingOf(a));
  else if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "new-low") {
    const rank = { "new-low": 0, strong: 1, routine: 2 };
    list.sort((a, b) => rank[a.verdict] - rank[b.verdict] || discountOf(b) - discountOf(a));
  } else {
    list.sort((a, b) => discountOf(b) - discountOf(a));
  }
  return list;
}

export function topByDiscount(deals, n) {
  return sortDeals(deals, "discount").slice(0, n);
}

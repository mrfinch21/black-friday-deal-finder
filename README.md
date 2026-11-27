# DealHound — Black Friday 2026 deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mrfinch21/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mrfinch21/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

**DealHound** sniffs out the real Black Friday bargains: 46 deals checked at their stores on Friday 27 November 2026, each with its product, store, store link, sale price, usual price, discount and check time — plus an honest verdict on whether the cut is really a deal (new low, strong deal, or routine sale, with the evidence). Search and filters by category, store, discount and verdict all work; the biggest cuts and the new lows sort to the top, and the same product at two stores is cross-referenced (AirPods Pro 3 at Amazon and Target, Switch 2 bundle at three stores).

## Deals

- **46 deals** across 13 categories (Audio, Laptops, Computers, TVs, Gaming, Phones, Tablets, Wearables, Accessories, Smart home, Kitchen & Home, Toys, PC parts) from 7 stores (Amazon, Best Buy, Target, Walmart, B&H Photo, Dell, Newegg).
- **10 new lows** (AirPods Pro 3 $149, Sony WH-1000XM6 $348, Beats Studio Pro $99, Apple Watch Series 12 $299, AirTag 2 $18, Fire TV Stick 4K $19, and more), discounts from 9% to 68%, total savings $8,764.95.
- Every price was read on 27 Nov 2026 from the store page or a deals roundup naming the store (CNN Underscored, TechSpot, TradingView / Benzinga, DealNews, TrendThread diary). Each card names its source and check time. Prices move all day on Black Friday — check the price at checkout.

## The site

Static files under `app/`, no build step, no network request at runtime — everything it shows lives in its own files:

- `app/index.html` — page shell, header stats, methodology footer
- `app/data.js` — all 46 deals, each with store link, prices, check time, source and verdict
- `app/filters.js` — search, filter (category / store / discount / verdict) and sort
- `app/views.js` — deal cards, top-cuts strip, filter bar, deal detail page
- `app/main.js` — boot + hash routes (`#/`, `#/deal/<id>`, `#/cat/<name>`)
- `app/style.css` — midnight-sale theme, single column on phones

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts && python3 -m http.server 8080 --directory out
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts` (the kit's copy, unchanged). The site can also be served straight from `app/` with any static server, e.g. `cd app && python3 -m http.server 8080`, then open http://localhost:8080. All routes are hash routes, so it works from local files too.

Screenshots in `screenshots/` are real renders of the site's own code: the full board, a deal detail page, the Audio filter working, and the phone layout.

License: MIT.

---

<sub>Entered on [make.fun](https://make.fun/?ref=yppeq605&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>

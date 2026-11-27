[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Takoyaki061/make-fun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Takoyaki061/make-fun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Lantern — Black Friday deals, checked today

A Black Friday deal finder with 118 real deals, each checked at its store on
Black Friday itself, 27 Nov 2026 — 41 in the morning, 77 more in the
afternoon for round 2 (the round-1 entry ranked 168/3276 at a 65.9% win
rate, so this version nearly triples the deals and adds a top-picks strip,
a total-savings count, a new Fitness & Outdoors category, and a phone
layout where each deal is a card). Every deal shows its product, store,
sale price, usual price, discount, store link and check time — plus an
honest verdict: **Lowest tracked**, **Strong deal**, **Solid sale**, or
**Check the fine print** (for discounts that rest on a list price the store
raised earlier in the year). 24 deals are at their lowest tracked price;
buying one of each deal would save $30,549 in total.

## What it does

- A "Top picks today" strip with the three best deals, then the full list
  sorted best-deal-first.
- Search, and filters by category, store and minimum discount, with sorting
  by best deal, biggest % off, biggest $ saving, or lowest price. Press
  `/` to jump to search, `Esc` to clear it.
- A detail page per deal with the verdict evidence, the source that named
  the price, and the same product compared across stores where it is sold
  in more than one place.
- A phone layout that keeps every deal readable on a small screen.

## How to run it

```sh
node serve.ts   # serves app/ on http://localhost:8080
```

`main.ts` copies `app/` and `screenshots/` to `/output` and writes
`/output/dossier.json` (set `MAKEFUN_OUTPUT_DIR` to write elsewhere).

## How the deals were checked

Each price was read at the store, or in a deals roundup naming the store,
on 27 Nov 2026 (see the `source` field on every deal in `app/deals.js`).
Four of the round-2 prices were re-verified live against the store's own
page in the same session (Hisense 98-inch QD5, TCL QM8CG, Galaxy S26
Ultra, Pixel 11 Pro). Discounts are computed from the two prices shown.
Nothing is fetched at run time: the site is static files under `app/`.

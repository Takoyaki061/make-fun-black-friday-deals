[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Takoyaki061/make-fun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Takoyaki061/make-fun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Lantern — Black Friday deals, checked today

A Black Friday deal finder with 41 real deals, each checked at its store on
Black Friday itself, 27 Nov 2026. Every deal shows its product, store, sale
price, usual price, discount, store link and check time — plus an honest
verdict: **Lowest tracked**, **Strong deal**, **Solid sale**, or **Check the
fine print** (for discounts that rest on a list price the store raised
earlier in the year).

## What it does

- Search, and filters by category, store and minimum discount, with sorting
  by best deal, biggest % off, biggest $ saving, or lowest price.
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
Discounts are computed from the two prices shown. Nothing is fetched at
run time: the site is static files under `app/`.

# Boost Hedge Calculator

A tiny, mobile-friendly React app for sizing a bookie-boost / Polymarket hedge on
the fly. Enter the boosted odds and the Polymarket **NO** ask, and it instantly
shows whether the position **locks**, the profit %, the shares to buy for €10 / €20
/ a custom stake, the USD hedge cost, the net EUR profit, and the breakeven NO price.

A second tab, **Rolling double** (2026-09-21), sizes a two-leg bookie parlay hedged one leg at a time:
the leg-2 hedge is bought only if leg 1 wins, and the share counts make all three outcomes (leg 1 fails;
leg 1 wins, leg 2 fails; both win) pay the same. It takes per-leg game info and produces a plain-text
summary to paste into a bet log. Math in [src/rolling.ts](src/rolling.ts), pinned by the spec's worked
example in [src/rolling.test.ts](src/rolling.test.ts) and swept over thousands of random positions by an
independent cash-flow replay in [src/rolling.invariants.test.ts](src/rolling.invariants.test.ts).

**SX as the hedge** (2026-10-02): an optional **SX %** field (the price in percent of the side backed on sx.bet, up to 3
decimals, used exactly as typed — SX shows percent; typing rounded decimal odds such as 2.13 for a real 2.1333 mis-sized
the stake; the maths converts with odds = 100 / %) adds a second panel under the Poly results, driven by the same boost odds, stakes and rate: its own LOCK %, the
**stake to place on SX** per row (sized so the SX win pays the bookie payout — SX takes 1% of the winnings only:
cost per $1 = 1 / (1 + 0.99·(odds − 1))), the breakeven as the highest SX % that still locks, the fee-included ¢ per $1 payout, and no void tail (SX refunds on a void, like the
bookie). Math in [src/calc.ts](src/calc.ts) (`sizeSx`, `breakevenSxOdds`), pinned in [src/calc.sx.test.ts](src/calc.sx.test.ts).

**Void line (Poly).** "Void 50-50" (next to Free bet) is ON by default: a called-off game pays 50¢ a share, so the line shows the void tail and the void chance at which the bet turns −EV. Untick it for a market under Polymarket's fair-price rule (new markets since 2026-12-14): a void then pays about the price you bought at, only the fee is lost, and the line shows what each 10¢ lower would cost.

**Bookie vs bookie** (2026-10-03): decimal vs decimal — one market backed at two bookies (two legs only, like the live scanner). Leg A's
stake as typed (default €10) or a total stake; every other leg is sized to pay the same and rounded to a multiple of
**€0.10**, floor or ceil, whichever keeps the higher worst-case profit — the same rule as the live scanner's
bookie-vs-bookie rows. Shows the exact lock %, the rounded worst case, per-leg stake (⧉ copies the bare number),
returns and profit, the breakeven odds for the last leg, and an optional free-bet leg A. Euro only. Math in
[src/calc.ts](src/calc.ts) (`sizeDecimalArb`), pinned in [src/calc.decimal.test.ts](src/calc.decimal.test.ts).

No backend, no storage — the only network call is the EUR→USD rate on load.

## Develop

```bash
npm install
npm run dev      # start the dev server
npm run test     # watch unit tests (formulas)
npm run test:run # run unit tests once
npm run build    # type-check + production build to dist/
```

The math lives in [src/calc.ts](src/calc.ts) as pure functions, pinned by the
Section 3 worked examples in [src/calc.test.ts](src/calc.test.ts).

## Deploy (GitHub Pages)

Two options, both configured:

1. **GitHub Actions (recommended).** Push to `main`; the workflow in
   [.github/workflows/deploy.yml](.github/workflows/deploy.yml) tests, builds, and
   publishes `dist/`. In the repo settings enable **Pages → Source: GitHub Actions**.
2. **Manual.** `npm run deploy` (uses `gh-pages` to push `dist/` to the `gh-pages`
   branch). Then set **Pages → Source: `gh-pages` branch**.

The Vite `base` is set to `/hedge-calc/` in [vite.config.ts](vite.config.ts) to match
the repo name. If you rename the repo, update `base` (and the favicon path in
[index.html](index.html)) to match.

# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/q190970079/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/q190970079/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HomeLedger — a household budget that runs entirely in your browser. The Rivera household's November 2026 in one place: $6,050 of income, $4,325.50 of spending across 10 categories, $800 moved to savings and $924.50 left over. Overview, searchable transactions, editable category budgets, savings goals and six-month reports — all offline, with hand-rolled SVG charts and every total summed from the same 43 transactions.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=k2f0jehz&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

## What is inside

- `app/` — the site itself: `index.html`, `style.css`, `data.js` (every figure for the example month), `charts.js` (hand-rolled SVG charts), `views.js` (page renderers), `main.js` (hash router, local storage and all the controls). No libraries, no network loads.
- `main.ts` — the entry runner: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` (Node 22, standard library only).
- `screenshots/` — four screenshots of the site running: overview, transactions, reports, and a phone-size budgets page.
- `shots.json` — which views the screenshots were taken of.

## Figures

November 2026, the Rivera household (a worked example): income $6,050 (salaries $5,400 + freelance $650), spending $4,325.50 — housing $1,850, groceries $790, transport $350, utilities $279, dining $201.50, kids & school $325, health $168, entertainment $104, clothing $140, home & misc $118 — savings $800 (13.2% savings rate), left over $924.50. Total category budget $4,550, so the month finished $224.50 under budget. Savings goals: emergency fund $8,400 of $12,000, family holiday $1,150 of $2,500, next car $3,200 of $9,000, kitchen renovation $1,800 of $6,000. See `#/reports` in the site for the six-month picture.

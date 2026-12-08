# Gaming M&A and Financial Performance

[![Tests](https://github.com/harsh-github007/Gaming-MA-Financial-Performance/actions/workflows/tests.yml/badge.svg)](https://github.com/harsh-github007/Gaming-MA-Financial-Performance/actions/workflows/tests.yml)

**Did big acquisitions pay off for video-game companies?** This project follows four buyers (Take-Two, Electronic Arts, Unity and Nazara) through the three years before and after a major deal, using their own reported financial statements. Every US figure is traced to the SEC filing that reports it.

| | |
| --- | --- |
| **Website** | [harsh-github007.github.io/Gaming-MA-Financial-Performance](https://harsh-github007.github.io/Gaming-MA-Financial-Performance/): interactive exhibits, explorer and data downloads |
| **Deal review (PDF)** | [Bought growth, paid in margins](research/deal-review/deal-review.pdf): a 14-page, fully cited bank-style report on what was paid, what happened year by year, and why companies keep acquiring |
| **Research paper (PDF)** | [Financial Performance Around Gaming-Industry Acquisitions: Four Descriptive Case Studies](research/revised-paper.pdf) (revised December 2026; [LaTeX source](research/revised-paper.tex), [what changed](research/corrections-v2.md), [first version](research/gaming-ma-financial-performance.pdf)) |

![The website: cover page with key takeaways and the deals covered](assets/screenshot.png)

## The answer in one minute

| Buyer | Target | Paid | Closed | What happened |
| --- | --- | ---: | --- | --- |
| Take-Two Interactive | Zynga | US$12.7 bn | May 2022 | **Written down.** US$5.9 bn of goodwill impaired in FY2024–25 |
| Electronic Arts | Codemasters, Glu Mobile, Playdemic | US$4.7 bn | Feb–Sep 2021 | **Held up.** No impairment; EA itself was taken private in August 2026 |
| Unity Software | ironSource | US$4.4 bn | Nov 2022 | **Promise missed.** Adjusted EBITDA US$390 m in 2024 against a US$1 bn target |
| Nazara Technologies (India) | Sportskeeda, Paper Boat Apps (Kiddopia) | INR 1.28 bn | 2019 | **Scale over margin.** Revenue roughly quadrupled; margin fell |

- **Every buyer got bigger.** Average revenue rose 8.6% to 42.1% a year between the before and after windows (annualised ratio of window averages, not organic growth).
- **Three of four got less profitable.** Operating margin fell at Take-Two (15.3% to −48.9%, or −13.3% before goodwill write-downs), EA (21.6% to 19.5%) and Nazara (23.1% to 10.6%). Unity stayed loss-making, but its margin improved slightly and its operating cash flow turned positive.
- **Most of each price was goodwill.** Between 53% and 80% of each booked price was recorded as goodwill, and goodwill grew from 9–24% to 20–46% of assets (three-year averages) at the three US buyers.
- **Shareholders trailed the market.** Take-Two fell 13.1% and Unity 17.5% on announcement day. To 27 November 2026 they returned 39.9% and 26.5%, against 56.0% and 91.1% for the S&P 500.

With four cases, these are descriptive associations, not estimates of what the deals caused. EA's original baseline includes some Codemasters months; a clean FY2018–20 baseline widens its margin decline from 2.1 to 5.2 percentage points. Nazara's margin is measured before depreciation, unlike the US companies' margins.

## Inside the website

**Scorecard and deal terms.** Each exhibit is numbered, sourced and explained in plain English, as in a bank research note.

![Scorecard and deal-terms exhibits](assets/screenshot-deals.png)

**Explorer.** Pick a buyer and one of nine measures. A one-line explanation of each measure, the before and after averages, the annual chart and a "Reading this" note appear together. The shaded year is when the deal closed, and it is left out of both averages.

![Interactive explorer showing Take-Two's operating margin by fiscal year](assets/screenshot-explorer.png)

The site also includes share-price charts against the S&P 500, a goodwill chart, a plain-English glossary, annual data tables and CSV downloads. Selections can be shared through the URL, for example `?company=EA&metric=operating_margin`.

## Method

For each deal, year 0 is the buyer's fiscal year in which the deal closed, and it is left out. The average of years −3 to −1 is compared with the average of years +1 to +3. EA's programme spans FY2021–22, so its original FY2019–21 window is kept, with a separate clean-baseline check. This is simpler than Healy, Palepu and Ruback (1992) and does not adjust for industry performance. The measures are:

- operating margin, also with goodwill impairments added back;
- net margin;
- return on assets and return on equity;
- operating cash flow to assets;
- current ratio;
- goodwill to assets.

[`analysis/analyze.py`](analysis/analyze.py) computes them from [`data/financials.csv`](data/financials.csv) and writes [`analysis/results.md`](analysis/results.md), the paper's charts, and the files the website reads.

## Data and sources

| File | Contents | Source |
| --- | --- | --- |
| `data/financials.csv` | Annual revenue, operating income, net income, assets, equity, current assets and liabilities, operating cash flow, goodwill and goodwill impairment | Take-Two, EA, Unity: 10-K filings via SEC XBRL. Nazara: Screener.in consolidated statements |
| `data/sources.csv` | Filing, XBRL tag and accession number for all 236 US values | SEC EDGAR (built by `analysis/sec_sources.py`) |
| `data/deals.csv` | Deal terms, dates and announcement-day share-price moves | Company announcements and press reports |
| `data/deal_terms.csv` | Booked price, intangibles and goodwill for each deal | Purchase-price allocations in the buyers' 10-K filings |
| `data/share_prices.csv` | Daily adjusted closes for TTWO, U and the S&P 500 | Yahoo Finance |
| `data/ratios.csv`, `data/pre_post.csv` | Ratios by year, and the before and after averages | Generated by `analysis/analyze.py` |

## Checking the numbers

```bash
python3 analysis/reproduce-audit.py
```

This standard-library script re-computes all 108 stored before-and-after figures from the CSV files and writes `analysis/verified-calculations.json`. Every Take-Two, EA and Unity input is matched to its 10-K in `data/sources.csv`. On EA's clean FY2018–20 baseline, operating cash flow to assets falls from 17.7% to 15.2%.

## Running it

```bash
python -m http.server 8000                       # then open http://localhost:8000
npm test                                         # checks the data files (Node 18+)
python analysis/analyze.py                       # recompute ratios, results and charts (pandas, matplotlib)
python research/deal-review/make_exhibits.py     # redraw the deal review charts
cd research && latexmk -pdf revised-paper.tex    # rebuild the paper (TeX Live)
```

The website is static HTML, CSS and JavaScript with no build step, and [Chart.js](https://www.chartjs.org/) is included in `assets/vendor/`. GitHub Pages publishes it from the `main` branch on every push.

## Project layout

```
index.html, assets/     the website
data/                   financial statements, deal terms, share prices, sources and computed ratios (CSV)
analysis/               analysis, audit and SEC-sourcing scripts, and results
research/               the research paper, its charts, and the deal review (LaTeX source and PDF)
tests/                  tests for the data files
```

For information only, not investment advice.

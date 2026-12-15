# Gaming M&A and Financial Performance

[![Tests](https://github.com/harsh-github007/Gaming-MA-Financial-Performance/actions/workflows/tests.yml/badge.svg)](https://github.com/harsh-github007/Gaming-MA-Financial-Performance/actions/workflows/tests.yml)

**Did higher revenue coincide with higher margins?** All four buyers had higher average revenue after their acquisitions. Three had lower operating margins. The size of the decline depends on the fiscal years, the companies and the treatment of goodwill.

[Dashboard](https://harsh-github007.github.io/Gaming-MA-Financial-Performance/) · [Springer paper](research/revised-paper.pdf) · [Deal review](research/deal-review/deal-review.pdf) · [Source checks](research/source-audit.md) · [Methods](research/mathematics.md)

![Gaming acquisitions and financial performance](assets/screenshot.png)

## Run the comparison

Start the local server from the project directory. Use Python 3. The site includes [Chart.js](https://www.chartjs.org/). It needs no build step or API key.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

1. Open the [sensitivity analysis](http://127.0.0.1:8000/#sensitivity).
2. Set **Measure** to **Operating margin**.
3. Set **Years on each side** to **3**.
4. Set **Transition year** to **Exclude**.
5. Set **Omit a buyer** to **Take-Two**.
6. Compare the two means in the **Without Take-Two** panel.
7. Change **Years on each side** to **1**.
8. Check the sign of the result without Take-Two.
9. Select **Export CSV**.

| Window on each side | Mean change, all four buyers | Mean change without Take-Two |
| --- | ---: | ---: |
| Three years | −19.25 pp | −4.27 pp |
| One year | −17.93 pp | +2.98 pp |

A percentage point (pp) measures the difference between two percentages. The mean gives each buyer equal weight. The one-year comparison changes sign when Take-Two leaves the sample.

Use the [annual explorer](http://127.0.0.1:8000/?company=EA&metric=operating_margin#explore) to inspect the source years for one company. Check the annual table against the plotted values.

View the [annual explorer](assets/screenshot-explorer.png) and [deal table](assets/screenshot-deals.png) as images.

## Compare the four buyers

The main comparison excludes the event year. It uses the three fiscal years on each side. The table shows arithmetic means of annual operating margins. The calculation uses unrounded values.

| Buyer | Targets | Event year | Earlier margin | Later margin | Change |
| --- | --- | ---: | ---: | ---: | ---: |
| Take-Two | Zynga | FY2023 | 15.31% | −48.88% | −64.19 pp |
| Electronic Arts (EA) | Codemasters, Glu Mobile, Playdemic | FY2022 | 21.60% | 19.46% | −2.14 pp |
| Unity | ironSource | FY2022 | −37.09% | −35.21% | +1.88 pp |
| Nazara | Sportskeeda, Paper Boat Apps | FY2020 | 23.14% | 10.59% | −12.55 pp |

Nazara reports profit before depreciation. The US companies use a different definition. The four-company mean describes these cases. It cannot establish an industry effect or show what each company would have earned without the deal.

### Check the accounting choices

- **Take-Two.** Adding back recorded goodwill impairment changes the later margin to −13.31%. The decline falls to 28.62 pp. The adjustment includes only separately identified goodwill charges.
- **EA.** The earlier window includes part of FY2021 after the Codemasters purchase. The [alternative calculation](analysis/verified-calculations.json) uses FY2018–20 instead of FY2019–21. The decline increases to 5.23 pp.
- **Unity.** The later margin remains negative. Including FY2022 in the later average changes the difference from +1.88 pp to −5.17 pp.
- **Nazara.** The two control dates were 16 September 2019 and 18 January 2020. Both fall in FY2020. Total consideration of ₹127.353 crore includes cash, equity and contingent payments. See the [prospectus reconciliation](research/source-audit.md#nazara).

### Check the purchase price

An announcement value and a purchase price can use different dates and definitions. For example, Take-Two announced a USD 12.7 billion enterprise value for Zynga. The [FY2023 filing, Note 20](https://www.sec.gov/Archives/edgar/data/946581/000162828023019851/ttwo-20230331.htm) reports USD 9,521.8 million of consideration at closing. The difference does not measure a loss.

EA reported USD 4,630 million for the three purchases, net of cash acquired. The [source notes](research/source-audit.md) reconcile the individual prices. They also explain the revision to Codemasters goodwill. Use these notes for corrections to the [earlier deal review](research/deal-review/deal-review.pdf).

## Interpret the sensitivity measures

The [calculation](assets/robustness.js) subtracts the earlier mean from the later mean for each buyer. The optional event year enters the later mean only. The analysis covers operating margin, adjusted operating margin, net margin, return on assets and operating cash flow divided by assets.

The company check removes one buyer at a time. The year check removes one fiscal year at a time within each buyer. Both windows must retain at least one observation. The resulting ranges measure dependence on the selected observations. They do not measure sampling uncertainty.

The scorecard annualises the ratio of average revenues over the gap between window midpoints. The gap is four years in the main comparison. This measure includes the acquired businesses.

## Verify the results

Run the commands from a second terminal in the project directory. Use Node.js 22 for the tests and Python 3 for the independent calculation.

```sh
npm test
python3 analysis/reproduce-audit.py
```

The [audit script](analysis/reproduce-audit.py) checks 108 saved fields against the annual statements. It writes [the calculation record](analysis/verified-calculations.json). The tests check local data and filing references. They do not download new filings.

| Evidence | Files |
| --- | --- |
| Annual statements and the 236 US filing references | [Financials](data/financials.csv) · [Source ledger](data/sources.csv) · [SEC extraction script](analysis/sec_sources.py) |
| Event dates, terms and purchase accounting | [Deal windows](data/deals.csv) · [US deal terms](data/deal_terms.csv) |
| Annual ratios and window averages | [Ratios](data/ratios.csv) · [Comparisons](data/pre_post.csv) · [Results](analysis/results.md) |
| Adjusted closing prices and benchmark | [Share prices](data/share_prices.csv) |
| Research history | [Paper source](research/revised-paper.tex) · [Correction history](research/corrections-v2.md) · [Earlier paper](research/gaming-ma-financial-performance.pdf) |

## Rebuild the figures and paper

The [analysis script](analysis/analyze.py) replaces the generated tables and figures. Use Python with NumPy, pandas and Matplotlib.

```sh
python3 analysis/analyze.py
python3 research/deal-review/make_exhibits.py
```

Build the revised paper from the `research` directory. Keep the [Springer Nature class](research/sn-jnl.cls) and the [figure directory](research/figures/) there. With TeX Live and latexmk, run these commands.

```sh
cd research
latexmk -pdf revised-paper.tex
```

If you use Tectonic, run `tectonic revised-paper.tex` from the same directory. Both builds write `revised-paper.pdf`.

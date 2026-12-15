# How much does one buyer or year change the result?

[Calculations](../assets/robustness.js) · [Fiscal windows](../data/deals.csv) · [Source notes](source-audit.md)

## Pair fiscal years within each buyer

Let $t_i$ be the transition fiscal year for buyer $i$. Select a radius $h$ of one, two or three years. Use offsets $P=\{-h,\ldots,-1\}$ and $Q=\{1,\ldots,h\}$. The optional transition-year setting adds zero to $Q$. It leaves $P$ unchanged.

For each fiscal year, calculate the ratio $x_{it}=100A_{it}/B_{it}$ from the [annual statement amounts](../data/ratios.csv). A margin uses revenue as its denominator. Return on assets and operating cash flow to assets use year-end assets. Require a strictly positive denominator.

$$
d_i = \frac{1}{|Q|}\sum_{q\in Q}x_{i,t_i+q}
      -\frac{1}{|P|}\sum_{p\in P}x_{i,t_i+p},
\qquad \bar d=\frac{1}{n}\sum_{i=1}^{n}d_i .
$$

The result is in percentage points. Years receive equal weight within each period. Buyers receive equal weight in the sample. A ratio of summed amounts would weight years by their denominators. The comparison never adds monetary values across currencies.

## Remove one buyer

Omitting buyer $i$ gives

$$
\bar d_{-i}=\frac{n\bar d-d_i}{n-1},
\qquad \bar d_{-i}-\bar d=\frac{\bar d-d_i}{n-1}.
$$

The smallest remaining mean therefore comes from removing the largest individual change. The largest remaining mean comes from removing the smallest change. These two deletions establish the exact range over single-buyer omissions.

The default comparison excludes year zero and uses three fiscal years on each side.

| Measure | Mean change | Median change | Smallest mean after one omission | Largest mean after one omission |
| --- | ---: | ---: | ---: | ---: |
| Operating margin | −19.25 | −7.35 | −26.29 | −4.27 |
| Margin with recorded goodwill charges added back | −10.36 | −7.35 | −14.44 | −4.27 |
| Net margin | −20.45 | −11.27 | −29.34 | −5.44 |
| Return on assets | −10.63 | −6.09 | −15.94 | −2.30 |
| Operating cash flow to assets | −1.59 | −2.79 | −4.85 | +0.87 |

Operating margin declines on average under every single-buyer deletion. The cash flow result changes sign when the sample excludes Take-Two. A negative sample mean alone cannot establish a common direction across buyers.

## Remove one fiscal year

If a period has $k>1$ values with mean $\mu$, removing $x$ gives $(k\mu-x)/(k-1)$. The buyer’s change therefore moves by $(\mu-x)/(k-1)$ for a later-period deletion. For an earlier-period deletion the sign reverses. The implementation checks each eligible year and leaves the opposite period fixed. With one year on each side, neither deletion is possible.

## Interpretation

- Take-Two’s operating margin changes by −64.19 points. Adding back recorded goodwill impairments in each annual numerator changes the result to −28.62 points. A blank impairment entry contributes no add-back. The data cannot establish that the economic loss was zero.
- EA closed Codemasters in FY2021, inside the original FY2019–21 baseline. The decline grows from 2.14 to 5.23 points when FY2018–20 replaces the baseline and FY2023–25 stays fixed. This separate check moves the whole baseline. The transition-year setting alone cannot correct the overlap.
- Nazara reports operating profit before depreciation. The operating-margin average combines different accounting definitions. The US-only comparison excludes Nazara and gives a change of −21.48 points.

These ranges measure sensitivity to observed cases and years. They provide neither sampling intervals nor a counterfactual estimate of what would have happened without the transactions.

"""Draw the exhibits for the deal review (research/deal-review/deal-review.pdf).

Reads data/financials.csv and writes PNG exhibits to research/deal-review/exhibits/.
    python research/deal-review/make_exhibits.py
"""
import csv
from pathlib import Path

import matplotlib
import matplotlib.dates
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "exhibits"
NAVY, BLUE, ORANGE, GREY, LIGHT, RED = "#0B2545", "#3E6FA3", "#E07A1F", "#8D99AE", "#DDE3EA", "#B23A48"
plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 9, "axes.edgecolor": GREY, "axes.labelcolor": NAVY,
    "xtick.color": NAVY, "ytick.color": NAVY, "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": LIGHT, "grid.linewidth": 0.6, "axes.axisbelow": True,
})

DEALS = {  # ticker: (completion fiscal year(s), unit label, scale)
    "TTWO": ([2023], "US$ bn", 1000),
    "EA": ([2021, 2022], "US$ bn", 1000),
    "U": ([2022], "US$ bn", 1000),
    "NAZARA": ([2020], "INR '000 crore", 1000),
}


def load():
    data = {}
    for r in csv.DictReader(open(ROOT / "data" / "financials.csv")):
        num = {k: (float(v) if v not in ("", None) else None) for k, v in r.items()
               if k not in ("company", "ticker", "currency", "unit", "period_end")}
        data.setdefault(r["ticker"], {})[int(r["fiscal_year"])] = num
    return data


def revenue_margin(ticker, rows):
    years = sorted(rows)
    done, unit, scale = DEALS[ticker]
    rev = [rows[y]["revenue"] / scale for y in years]
    om = [None if rows[y]["operating_income"] is None else 100 * rows[y]["operating_income"] / rows[y]["revenue"] for y in years]
    fig, ax = plt.subplots(figsize=(6.4, 2.7))
    for y in done:
        ax.axvspan(y - 0.5, y + 0.5, color=LIGHT, alpha=0.7, lw=0, zorder=0)
    ax.bar(years, rev, color=NAVY, width=0.62, zorder=2, label=f"Revenue ({unit}, left)")
    ax.set_ylabel(unit)
    ax.set_xticks(years)
    ax.set_xticklabels([f"FY{str(y)[2:]}" for y in years])
    ax2 = ax.twinx()
    ax2.grid(False)
    ax2.spines["right"].set_visible(True)
    xs = [y for y, v in zip(years, om) if v is not None]
    vs = [v for v in om if v is not None]
    ax2.plot(xs, vs, color=ORANGE, lw=2, marker="o", ms=4, zorder=3, label="Operating margin (%, right)")
    ax2.axhline(0, color=ORANGE, lw=0.6, ls=":")
    ax2.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}%"))
    for x, v in zip(xs, vs):
        ax2.annotate(f"{v:.0f}%", (x, v), textcoords="offset points", xytext=(0, 7), ha="center", fontsize=7, color=ORANGE,
                     bbox=dict(boxstyle="round,pad=0.15", fc="white", ec="none", alpha=0.85))
    h1, l1 = ax.get_legend_handles_labels()
    h2, l2 = ax2.get_legend_handles_labels()
    ax.legend(h1 + h2, l1 + l2, loc="upper left", frameon=False, fontsize=7.5, ncol=2, bbox_to_anchor=(0, 1.16))
    fig.tight_layout()
    fig.savefig(OUT / f"{ticker.lower()}-revenue-margin.png", dpi=220)
    plt.close(fig)


def margin_dumbbell():
    # Operating margin, three-year averages before and after (analysis/results.md).
    rows = [("Take-Two / Zynga", 15.3, -48.9), ("Take-Two, before impairment", 15.3, -13.3),
            ("EA / Codemasters, Glu, Playdemic", 21.6, 19.5), ("Unity / ironSource", -37.1, -35.2),
            ("Nazara / Sportskeeda, Kiddopia*", 23.1, 10.6)]
    fig, ax = plt.subplots(figsize=(6.4, 2.4))
    for i, (name, a, b) in enumerate(reversed(rows)):
        ax.plot([a, b], [i, i], color=GREY, lw=2, zorder=1)
        ax.scatter([a], [i], color=BLUE, s=40, zorder=2, label="Before (3-yr avg)" if i == 0 else None)
        ax.scatter([b], [i], color=ORANGE, s=40, zorder=2, label="After (3-yr avg)" if i == 0 else None)
        ax.annotate(f"{a:.1f}%", (a, i), textcoords="offset points", xytext=(0, 7), ha="center", fontsize=7, color=BLUE)
        ax.annotate(f"{b:.1f}%", (b, i), textcoords="offset points", xytext=(0, -12), ha="center", fontsize=7, color=NAVY)
    ax.set_yticks(range(len(rows)))
    ax.set_yticklabels([r[0] for r in reversed(rows)])
    ax.axvline(0, color=GREY, lw=0.8)
    ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}%"))
    ax.set_xlim(-58, 32)
    ax.set_ylim(-0.6, len(rows) - 0.4)
    ax.legend(frameon=False, fontsize=7.5, loc="upper left", ncol=2, bbox_to_anchor=(0, 1.18))
    fig.tight_layout()
    fig.savefig(OUT / "margin-before-after.png", dpi=220)
    plt.close(fig)


def promised_vs_delivered():
    fig, axes = plt.subplots(1, 2, figsize=(6.4, 2.4))
    ax = axes[0]
    vals = [("Goodwill at\nFY23 year-end", 6.767, NAVY), ("Written down\nFY24 + FY25", 2.342 + 3.545, RED), ("Left at\nFY26 year-end", 1.062, GREY)]
    ax.bar(range(3), [v for _, v, _ in vals], color=[c for _, _, c in vals], width=0.6)
    for i, (_, v, _) in enumerate(vals):
        ax.annotate(f"${v:.1f}bn", (i, v), textcoords="offset points", xytext=(0, 3), ha="center", fontsize=7.5, color=NAVY)
    ax.set_xticks(range(3))
    ax.set_xticklabels([n for n, _, _ in vals], fontsize=7.5)
    ax.set_title("Take-Two: goodwill (US$ bn)", fontsize=8.5, color=NAVY, loc="left")
    ax.set_ylim(0, 7.8)
    ax = axes[1]
    vals = [("Promised run rate\nby end-2024", 1000, NAVY), ("Q4 2024\n× 4", 106 * 4, ORANGE), ("Full year\n2024", 390, ORANGE)]
    ax.bar(range(3), [v for _, v, _ in vals], color=[c for _, _, c in vals], width=0.6)
    for i, (_, v, _) in enumerate(vals):
        ax.annotate(f"${v:,.0f}m", (i, v), textcoords="offset points", xytext=(0, 3), ha="center", fontsize=7.5, color=NAVY)
    ax.set_xticks(range(3))
    ax.set_xticklabels([n for n, _, _ in vals], fontsize=7.5)
    ax.set_title("Unity: Adjusted EBITDA (US$ m)", fontsize=8.5, color=NAVY, loc="left")
    ax.set_ylim(0, 1150)
    fig.tight_layout()
    fig.savefig(OUT / "promised-vs-delivered.png", dpi=220)
    plt.close(fig)


def price_allocation():
    """Share of each booked purchase price recorded as goodwill and as identified intangibles."""
    rows = list(csv.DictReader(open(ROOT / "data" / "deal_terms.csv")))
    labels = [f"{r['acquirer'].replace('Electronic Arts', 'EA')} / {r['target']}" for r in rows][::-1]
    gw = [100 * float(r["goodwill_usd_m"]) / float(r["booked_price_usd_m"]) for r in rows][::-1]
    ia = [100 * float(r["intangibles_usd_m"]) / float(r["booked_price_usd_m"]) for r in rows][::-1]
    price = [float(r["booked_price_usd_m"]) / 1000 for r in rows][::-1]
    fig, ax = plt.subplots(figsize=(7.2, 2.6))
    y = range(len(rows))
    ax.barh([i + 0.2 for i in y], gw, height=0.38, color=NAVY, label="Goodwill")
    ax.barh([i - 0.2 for i in y], ia, height=0.38, color=ORANGE, label="Identified intangibles")
    for i in y:
        ax.text(gw[i] + 1, i + 0.2, f"{gw[i]:.0f}%", va="center", fontsize=7, color=NAVY)
        ax.text(ia[i] + 1, i - 0.2, f"{ia[i]:.0f}%", va="center", fontsize=7, color=ORANGE)
    ax.set_yticks(list(y), [f"{l}  (US${p:.1f}bn)" for l, p in zip(labels, price)])
    ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}%"))
    ax.set_xlim(0, 95)
    ax.set_xlabel("% of purchase price as booked at closing")
    ax.legend(loc="lower right", frameon=False, fontsize=7.5)
    fig.tight_layout()
    fig.savefig(OUT / "price-allocation.png", dpi=220)
    plt.close(fig)


def ttwo_bridge(data):
    """Take-Two operating income, with acquired-intangible amortisation and goodwill impairment added back."""
    amort = {2022: 64.8, 2023: 1506.7, 2024: 1418.9, 2025: 922.6, 2026: 725.7}  # AmortizationOfIntangibleAssets, 10-K XBRL
    yrs = list(amort)
    oi = [data["TTWO"][y]["operating_income"] for y in yrs]
    imp = [data["TTWO"][y]["goodwill_impairment"] or 0 for y in yrs]
    am = [amort[y] for y in yrs]
    adj = [o + a + i for o, a, i in zip(oi, am, imp)]
    fig, ax = plt.subplots(figsize=(7.2, 2.9))
    x = range(len(yrs))
    ax.bar(x, [v / 1000 for v in oi], width=0.55, color=RED, label="Reported operating income")
    ax.plot(x, [v / 1000 for v in adj], color=NAVY, marker="o", lw=2, label="Adding back intangible amortisation and goodwill impairment")
    for i, v in enumerate(adj):
        ax.annotate(f"{v/1000:.2f}", (i, v / 1000), textcoords="offset points", xytext=(0, 7), ha="center", fontsize=7, color=NAVY)
    for i, v in enumerate(oi):
        ax.annotate(f"{v/1000:.2f}", (i, v / 1000), textcoords="offset points", xytext=(0, -11), ha="center", fontsize=7, color=RED if v < 0 else "white")
    ax.axhline(0, color=GREY, lw=0.8)
    ax.set_xticks(list(x), [f"FY{y % 100}" for y in yrs])
    ax.set_ylabel("US$ bn")
    ax.set_ylim(-5, 1.3)
    ax.legend(loc="lower left", frameon=False, fontsize=7.5)
    fig.tight_layout()
    fig.savefig(OUT / "ttwo-bridge.png", dpi=220)
    plt.close(fig)


def share_prices():
    """Total return since the last close before announcement, against the S&P 500."""
    import datetime as dt
    rows = list(csv.DictReader(open(ROOT / "data" / "share_prices.csv")))
    fig, axes = plt.subplots(1, 2, figsize=(7.2, 2.7))
    for ax, (tk, name, pre, close) in zip(axes, [("TTWO", "Take-Two", "2022-01-07", "2022-05-23"),
                                                  ("U", "Unity", "2022-07-12", "2022-11-07")]):
        sub = [r for r in rows if r["date"] >= pre and r[tk] and r["SP500"]]
        d = [dt.date.fromisoformat(r["date"]) for r in sub]
        p = [100 * float(r[tk]) / float(sub[0][tk]) for r in sub]
        s = [100 * float(r["SP500"]) / float(sub[0]["SP500"]) for r in sub]
        ax.plot(d, p, color=NAVY, lw=1.3, label=name)
        ax.plot(d, s, color=GREY, lw=1.1, label="S&P 500 (price index)")
        ax.axhline(100, color=GREY, lw=0.6, ls=":")
        ax.axvline(dt.date.fromisoformat(close), color=ORANGE, lw=0.9, ls="--")
        ax.text(dt.date.fromisoformat(close), min(min(p), min(s)), " deal closes", color=ORANGE, fontsize=7, va="bottom")
        ax.annotate(f"{p[-1]:.0f}", (d[-1], p[-1]), textcoords="offset points", xytext=(3, 0), fontsize=7, color=NAVY, va="center")
        ax.annotate(f"{s[-1]:.0f}", (d[-1], s[-1]), textcoords="offset points", xytext=(3, 0), fontsize=7, color=GREY, va="center")
        ax.set_title(f"{name}: indexed to 100 the day before announcement", fontsize=8, color=NAVY, loc="left")
        ax.legend(loc="upper left", frameon=False, fontsize=7)
        ax.xaxis.set_major_locator(matplotlib.dates.YearLocator())
        ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%Y"))
    fig.tight_layout()
    fig.savefig(OUT / "share-prices.png", dpi=220)
    plt.close(fig)


def unity_segments():
    """Unity revenue by segment, from the 10-K revenue tables."""
    yrs = [2022, 2023, 2024, 2025]
    create = [716.1, 859.2, 614.0, 621.4]
    grow = [674.9, 1328.1, 1199.3, 1228.2]
    fig, ax = plt.subplots(figsize=(7.2, 2.5))
    x = range(len(yrs))
    ax.bar(x, create, width=0.55, color=BLUE, label="Create Solutions (engine)")
    ax.bar(x, grow, width=0.55, bottom=create, color=NAVY, label="Grow Solutions (ads, incl. ironSource)")
    for i in x:
        ax.text(i, create[i] / 2, f"{create[i]:,.0f}", ha="center", va="center", color="white", fontsize=7)
        ax.text(i, create[i] + grow[i] / 2, f"{grow[i]:,.0f}", ha="center", va="center", color="white", fontsize=7)
    ax.set_xticks(list(x), [str(y) for y in yrs])
    ax.set_ylabel("US$ m")
    ax.legend(loc="upper left", frameon=False, fontsize=7.5)
    ax.set_ylim(0, 2600)
    fig.tight_layout()
    fig.savefig(OUT / "unity-segments.png", dpi=220)
    plt.close(fig)


def main():
    OUT.mkdir(exist_ok=True)
    data = load()
    for t in DEALS:
        revenue_margin(t, data[t])
    margin_dumbbell()
    promised_vs_delivered()
    price_allocation()
    ttwo_bridge(data)
    share_prices()
    unity_segments()
    print("exhibits written to", OUT)


if __name__ == "__main__":
    main()

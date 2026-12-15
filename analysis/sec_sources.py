"""Trace every US figure in data/financials.csv to the SEC filing it comes from.

For each company, fiscal year and field, this looks up the value in the SEC's XBRL
company facts (the latest 10-K that reports that period) and writes data/sources.csv with
the value, the filing form, its accession number, filing date and a link to the filing.
Values that no 10-K confirms within 0.5%, and blanks a filing could fill, are reported.

    SEC_USER_AGENT="your-name your-email" python analysis/sec_sources.py

The SEC asks automated clients to identify themselves in the User-Agent header.
Nazara Technologies is listed in India and does not file with the SEC; its figures come
from its consolidated statements as compiled by Screener.in.
"""
import csv
import json
import os
import sys
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CIK = {"TTWO": 946581, "EA": 712515, "U": 1810806}
TAGS = {
    "revenue": ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax", "SalesRevenueNet"],
    "operating_income": ["OperatingIncomeLoss"],
    "net_income": ["NetIncomeLoss"],
    "total_assets": ["Assets"],
    "equity": ["StockholdersEquity"],
    "current_assets": ["AssetsCurrent"],
    "current_liabilities": ["LiabilitiesCurrent"],
    "operating_cash_flow": ["NetCashProvidedByUsedInOperatingActivities",
                            "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations"],
    "goodwill": ["Goodwill"],
    "goodwill_impairment": ["GoodwillImpairmentLoss"],
}
INSTANT = {"total_assets", "equity", "current_assets", "current_liabilities", "goodwill"}


def facts(cik):
    url = f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010d}.json"
    agent = os.environ.get("SEC_USER_AGENT", "research-script contact@example.org")
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": agent}), timeout=60) as r:
        return json.load(r)["facts"]["us-gaap"]


def lookup(f, field, end, want=None):
    """The 10-K value for a fiscal year ending on `end`.

    Companies repeat each figure in later filings, occasionally rounded. If `want` is given,
    the latest 10-K whose value matches it (within 0.5%) is returned; otherwise, or if none
    matches, the latest 10-K that reports the period.
    """
    found = []
    for tag in TAGS[field]:
        for u in f.get(tag, {}).get("units", {}).get("USD", []):
            if u["end"] != end or not u.get("form", "").startswith("10-K"):
                continue
            if field not in INSTANT:
                if "start" not in u or (date.fromisoformat(end) - date.fromisoformat(u["start"])).days < 350:
                    continue
            found.append(dict(u, tag=tag))
        if found:
            break
    if not found:
        return None
    found.sort(key=lambda u: u["filed"])
    if want is not None:
        match = [u for u in found if abs(u["val"] / 1e6 - want) <= max(1.0, 0.005 * abs(want))]
        if match:
            return match[-1]
    return found[-1]


def main():
    rows = list(csv.DictReader(open(ROOT / "data" / "financials.csv")))
    out, problems = [], []
    cache = {}
    for r in rows:
        t = r["ticker"]
        if t not in CIK:
            continue
        if t not in cache:
            cache[t] = facts(CIK[t])
        f = cache[t]
        for field in TAGS:
            u = lookup(f, field, r["period_end"], float(r[field]) if r[field] != "" else None)
            if not u:
                continue
            sec = u["val"] / 1e6
            accn = u["accn"]
            out.append({
                "ticker": t, "fiscal_year": r["fiscal_year"], "field": field,
                "value_usd_m": round(sec, 1), "xbrl_tag": u["tag"], "form": u["form"],
                "accession": accn, "filed": u["filed"],
                "url": f"https://www.sec.gov/Archives/edgar/data/{CIK[t]}/{accn.replace('-', '')}/",
            })
            mine = r[field]
            if mine == "":
                problems.append(f"{t} FY{r['fiscal_year']} {field}: missing, filing has {sec:.1f}")
            elif abs(float(mine) - sec) > max(1.0, 0.005 * abs(sec)):
                problems.append(f"{t} FY{r['fiscal_year']} {field}: csv {mine}, filing {sec:.1f}")
    with open(ROOT / "data" / "sources.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(out[0]))
        w.writeheader()
        w.writerows(out)
    print(f"{len(out)} values traced to SEC filings")
    for p in problems:
        print("  " + p)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

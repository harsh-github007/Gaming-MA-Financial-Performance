# Deal values and fiscal windows

The [US deal table](../data/deal_terms.csv) records the value at announcement and the purchase price in the first annual filing after closing. The two columns can differ in valuation date, units of consideration and treatment of acquired cash. A difference between the columns cannot measure a gain or a loss.

## US acquisitions

All amounts are USD millions. Follow the announcement link for the original quote. The closing date links to the purchase accounting.

| Buyer and target | Announcement | Closed | Reported purchase price | Goodwill | Identifiable intangibles |
| --- | --- | --- | ---: | ---: | ---: |
| Take-Two, Zynga | [10 Jan 2022](https://www.sec.gov/Archives/edgar/data/946581/000119312522005771/d282059dex991.htm) · 12,700 enterprise value | [23 May 2022](https://www.sec.gov/Archives/edgar/data/946581/000162828023019851/ttwo-20230331.htm) | 9,521.8 | 5,994.4 | 5,532 |
| EA, Codemasters | [14 Dec 2020](https://www.sec.gov/Archives/edgar/data/712515/000071251520000092/ea-20201214.htm) · 1,200 implied enterprise value | [18 Feb 2021](https://www.sec.gov/Archives/edgar/data/712515/000071251521000064/R13.htm) | 1,227 | 984 | 293 |
| EA, Glu Mobile | [8 Feb 2021](https://www.sec.gov/Archives/edgar/data/712515/000119312521032346/d125236dex991.htm) · 2,100 enterprise value | [29 Apr 2021](https://www.sec.gov/Archives/edgar/data/712515/000071251522000011/ea-20220331.htm) | 2,002 | 1,506 | 526 |
| EA, Playdemic | [23 Jun 2021](https://www.sec.gov/Archives/edgar/data/712515/000119312521196861/d167594d8k.htm) · 1,400 cash | [20 Sep 2021](https://www.sec.gov/Archives/edgar/data/712515/000071251522000011/ea-20220331.htm) | 1,401 | 1,031 | 438 |
| Unity, ironSource | [13 Jul 2022](https://www.sec.gov/Archives/edgar/data/1810806/000119312522192279/d367013dex991.htm) · 4,400 equity value | [7 Nov 2022](https://www.sec.gov/Archives/edgar/data/1810806/000181080623000016/unity-20221231.htm) | 2,915.6 | 1,543.1 | 1,270 |

- **Take-Two.** FY2023 Note 20 shows cash of 3,992.4, shares worth 5,377.7 and replacement awards of 151.7. These sum to 9,521.8. The [FY2024 allocation](https://www.sec.gov/Archives/edgar/data/946581/000162828024024623/R51.htm) includes cash acquired and liabilities assumed. Goodwill plus identifiable intangibles exceeds consideration because the other net assets are negative.
- **EA.** Note 7 reports each purchase price net of cash acquired. These prices sum to 4,630. The 4,700 announcement sum mixes two enterprise values with a cash quote. Glu alone had an announced equity value of 2,400. The [FY2022 note](https://www.sec.gov/Archives/edgar/data/712515/000071251522000011/ea-20220331.htm) records a 29 reduction to preliminary Codemasters goodwill. Use 984 to reproduce the FY2021 allocation and 955 for the adjusted amount.
- **Unity.** FY2022 Note 5 describes newly issued shares and assumed awards. Divide the [allocation table](https://www.sec.gov/Archives/edgar/data/1810806/000181080623000016/R28.htm) by 1,000 to convert thousands to millions. Use the deal table rather than the combined total for all 2022 purchases.

## Nazara

The [issuer prospectus, Note 39(1) A–C](https://www.nomuranow.com/portal/site/nnextranet/resources/assets/files/nazoff.pdf#page=365) gives the following acquisition terms. Values are INR millions. Divide by ten for INR crore.

| Target | Control date | Voting equity acquired | Cash | Equity issued | Contingent value | Consideration |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Absolute Sports (Sportskeeda) | 16 Sep 2019 | 62.16% | 95.00 | 343.43 | 0 | 438.43 |
| Paper Boat Apps (Kiddopia) | 18 Jan 2020 | 50.91% | 300.10 | 300.00 | 235.00 | 835.10 |

Nazara consolidated Absolute Sports from 30 September for convenience. The Paper Boat contingent amount includes 135 in equity and 100 in cash. The two purchases total ₹1,273.53 million. Only ₹395.10 million was initial cash consideration.

[Note 39(1) D](https://www.nomuranow.com/portal/site/nnextranet/resources/assets/files/nazoff.pdf#page=366) reconciles consideration to net assets less non-controlling interests plus goodwill. For Absolute Sports, 241.14 − 91.24 + 288.53 = 438.43. For Paper Boat Apps, 776.08 − 380.98 + 440.00 = 835.10. The Paper Boat allocation was provisional. These are partial acquisitions. The US prices use different accounting bases.

## Window checks

Use the buyer’s fiscal year label in [annual financials](../data/financials.csv). Exclude the transition year. The first and last years below are inclusive.

| Buyer | Earlier window | Transition | Later window |
| --- | --- | --- | --- |
| Take-Two | FY2020–22 | FY2023 | FY2024–26 |
| EA, original comparison | FY2019–21 | FY2022 | FY2023–25 |
| EA, before all three closings | FY2018–20 | FY2021 and FY2022 | FY2023–25 |
| Unity | FY2019–21 | FY2022 | FY2023–25 |
| Nazara | FY2017–19 | FY2020 | FY2021–23 |

EA’s original comparison includes some Codemasters operations in FY2021. The alternative removes that overlap and moves the earlier window back one year. Nazara’s FY2020 also includes Halaplay and CrimzonCode. The consolidated statements cannot isolate returns on individual acquisitions. Keep Nazara’s pre-depreciation margin separate from US operating margins.

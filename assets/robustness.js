// Each issuer contributes one paired difference. Dollar and rupee levels
// never enter the same mean. Ratios use the original statement amounts.
const fields = {
  operating_margin: ['operating_income', 'revenue'],
  operating_margin_ex_impairment: ['operating_income', 'revenue'],
  net_margin: ['net_income', 'revenue'],
  roa: ['net_income', 'total_assets'],
  ocf_to_assets: ['operating_cash_flow', 'total_assets'],
};
const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length;
const range = xs => xs.length ? {low: Math.min(...xs), high: Math.max(...xs)} :
  {low: null, high: null};

function percent(row, metric) {
  const [num, den] = fields[metric];
  if (!Number.isFinite(row[num]) || !Number.isFinite(row[den]) || row[den] <= 0) {
    throw new RangeError(`Invalid ${metric} inputs for ${row.ticker} FY${row.fiscal_year}`);
  }
  // Follow the existing statement convention. A blank means no separately
  // identified goodwill charge to add back. It does not certify zero impairment.
  const add = metric === 'operating_margin_ex_impairment' ? row.goodwill_impairment : '';
  const charge = add === '' || add == null ? 0 : add;
  if (!Number.isFinite(charge) || charge < 0) throw new RangeError('Invalid goodwill impairment');
  return 100 * (row[num] + charge) / row[den];
}

/**
 * The baseline uses equal annual weights in years -radius to -1 and +1
 * to +radius. includeEvent adds fiscal year zero only to the latter mean.
 * Year omission keeps both windows nonempty. No value is interpolated.
 * The outer envelope omits one issuer at a time. Neither envelope estimates
 * sampling uncertainty, the acquisition effect, or counterfactual returns.
 */
export function paired({deals, ratios}, metric='operating_margin', radius=3, includeEvent=false) {
  if (!Object.hasOwn(fields, metric) || ![1, 2, 3].includes(radius) || typeof includeEvent !== 'boolean') {
    throw new RangeError('Specify a supported ratio, a radius of 1 to 3, and an event-year rule');
  }
  if (deals.length < 2 || new Set(deals.map(d => d.ticker)).size !== deals.length) {
    throw new RangeError('Use at least two distinct issuers');
  }
  const rows = deals.map(({ticker, event_year: year}) => {
    if (!ticker || !Number.isInteger(year)) throw new RangeError('Missing ticker or event year');
    const annual = new Map();
    for (const row of ratios) {
      if (row.ticker !== ticker) continue;
      if (annual.has(row.fiscal_year)) throw new RangeError(`Duplicate ${ticker} FY${row.fiscal_year}`);
      annual.set(row.fiscal_year, row);
    }
    function value(fy) {
      if (!annual.has(fy)) throw new RangeError(`Missing ${ticker} FY${fy}`);
      return percent(annual.get(fy), metric);
    }
    const preYears = Array.from({length: radius}, (_, i) => year-radius+i);
    const postYears = Array.from({length: radius}, (_, i) => year+1+i);
    if (includeEvent) postYears.unshift(year);
    const pre = mean(preYears.map(value));
    const post = mean(postYears.map(value));
    const omissions = [];
    for (const omit of [...preYears, ...postYears]) {
      const before = preYears.filter(y => y !== omit);
      const after = postYears.filter(y => y !== omit);
      if (before.length && after.length) {
        omissions.push({year: omit, change: mean(after.map(value)) - mean(before.map(value))});
      }
    }
    return {ticker, pre, post, change: post-pre, preYears, postYears, omissions,
      ...range(omissions.map(r => r.change))};
  });
  const changes = rows.map(r => r.change).sort((a, b) => a-b);
  const center = (changes.length - 1) / 2;
  const median = (changes[Math.floor(center)] + changes[Math.ceil(center)]) / 2;
  for (const row of rows) row.without = mean(rows.filter(r => r !== row).map(r => r.change));
  return {mean: mean(changes), median, negative: changes.filter(x => x < 0).length,
    ...range(rows.map(r => r.without)), rows};
}

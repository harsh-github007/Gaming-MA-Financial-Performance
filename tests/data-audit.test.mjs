// Independently reconstruct the browser's CSV inputs from the local statements.
// This checks the saved source ledger. It does not retrieve the filings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../assets/data.js';

const load = name => parseCSV(readFileSync(new URL(`../data/${name}.csv`, import.meta.url), 'utf8'));
const finances = load('financials');
const deals = load('deals');
const terms = load('deal_terms');
const fields = Object.keys(finances[0]).slice(6);
const yearKey = r => `${r.ticker}/${r.fiscal_year}`;
const issuers = { TTWO: 946581, EA: 712515, U: 1810806 };
const fiscalRanges = { TTWO: [2018, 2026], EA: [2018, 2026], U: [2018, 2025], NAZARA: [2017, 2026] };

function unique(rows, key) {
  const map = new Map(rows.map(r => [key(r), r]));
  assert.equal(map.size, rows.length, 'duplicate record');
  return map;
}

function validDate(date) {
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(date).toISOString().slice(0, 10), date);
}

// ratios.csv and pre_post.csv round the final result to four decimal places.
function match(actual, expected, tag) {
  if (expected === '') return assert.equal(actual, '', tag);
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= 0.000050001,
    `${tag}: ${actual} vs ${expected}`);
}

test('local statements preserve fiscal dates, original units and documented gaps', () => {
  const index = unique(finances, yearKey);
  assert.equal(index.size, 36);
  for (const [symbol, [start, end]] of Object.entries(fiscalRanges)) {
    for (let year = start; year <= end; year++) {
      const key = `${symbol}/${year}`;
      const r = index.get(key);
      assert.ok(r, key);
      assert.deepEqual([r.currency, r.unit], symbol === 'NAZARA' ? ['INR', 'crore'] : ['USD', 'million']);
      assert.equal(r.period_end, year + (symbol === 'U' ? '-12-31' : '-03-31'));
      assert.ok(r.revenue > 0 && r.equity > 0);
      const missing = new Set();
      if (symbol !== 'TTWO' || year < 2022) missing.add('goodwill_impairment');
      if (symbol === 'NAZARA' || key === 'U/2018') {
        missing.add('current_assets');
        missing.add('current_liabilities');
        missing.add(symbol === 'NAZARA' ? 'goodwill' : 'total_assets');
      }
      for (const field of fields) {
        if (missing.has(field)) assert.equal(r[field], '', key + ' ' + field);
        else assert.ok(Number.isFinite(r[field]), key + ' ' + field);
      }
    }
  }
});

test('each populated US financial cell has one matching SEC ledger entry', () => {
  const refs = unique(load('sources'), r => yearKey(r) + '/' + r.field);
  assert.equal(refs.size, 236);
  for (const r of finances.filter(row => row.ticker in issuers)) {
    for (const field of fields) {
      if (r[field] === '') continue;
      const key = yearKey(r) + '/' + field;
      const ref = refs.get(key);
      assert.ok(ref, key);
      assert.equal(ref.value_usd_m, r[field], key);
      assert.ok(ref.xbrl_tag.trim());
      assert.match(ref.form, /^10-K(?:\/A)?$/);
      assert.match(ref.accession, /^\d{10}-\d{2}-\d{6}$/);
      validDate(ref.filed);
      assert.ok(ref.filed >= r.period_end, key);
      assert.equal(ref.url, `https://www.sec.gov/Archives/edgar/data/${issuers[r.ticker]}/${ref.accession.replaceAll('-', '')}/`);
      refs.delete(key);
    }
  }
  assert.equal(refs.size, 0, 'unmatched source rows');
});

test('announcement values reconcile only within a currency and matching deal group', () => {
  assert.equal(unique(terms, r => r.deal).size, 5);
  const index = unique(deals, r => r.ticker);
  assert.equal(index.size, 4);
  for (const term of terms) {
    validDate(term.announced);
    validDate(term.closed);
    assert.ok(term.announced <= term.closed);
    for (const key of ['headline_value_usd_m', 'booked_price_usd_m', 'intangibles_usd_m', 'goodwill_usd_m']) {
      assert.ok(Number.isFinite(term[key]) && term[key] > 0, term.deal);
    }
    for (const key of ['source_terms', 'source_accounting']) assert.match(term[key], /^\d{10}-\d{2}-\d{6}$/);
    assert.ok(term.value_basis.trim());
  }
  for (const symbol of Object.keys(issuers)) {
    const deal = index.get(symbol);
    const group = terms.filter(row => row.deal.startsWith(symbol.toLowerCase() + '_'));
    const headline = group.reduce((sum, row) => sum + row.headline_value_usd_m, 0);
    assert.equal(deal.value_usd_bn, headline / 1000);
    assert.equal(deal.announced, group.map(r => r.announced).sort()[0]);
    assert.equal(deal.completed, group.map(r => r.closed).sort().at(-1));
    const end = y => finances.find(r => r.ticker === symbol && r.fiscal_year === y).period_end;
    assert.ok(end(deal.event_year - 1) < deal.completed && deal.completed <= end(deal.event_year));
    // One of the three EA deals already contributes to the comparison window.
    const earlier = group.filter(row => row.closed <= end(deal.event_year - 1));
    assert.deepEqual(earlier.map(row => row.deal), symbol === 'EA' ? ['ea_codemasters'] : []);
  }
  // No exchange rate is supplied for the smaller INR transactions.
  const nazara = index.get('NAZARA');
  assert.equal(nazara.completed, '2020-01-18');
  assert.equal(nazara.event_year, 2020);
  assert.equal(nazara.value_usd_bn, '');
});

function recompute(row, previous) {
  const divide = (a, b) => a === '' || b === '' ? '' : a / b;
  return {
    revenue_growth: previous ? row.revenue / previous.revenue - 1 : '',
    operating_margin: row.operating_income / row.revenue,
    operating_margin_ex_impairment: (row.operating_income + (row.goodwill_impairment || 0)) / row.revenue,
    net_margin: row.net_income / row.revenue,
    roa: divide(row.net_income, row.total_assets),
    roe: divide(row.net_income, row.equity),
    ocf_to_assets: divide(row.operating_cash_flow, row.total_assets),
    current_ratio: divide(row.current_assets, row.current_liabilities),
    goodwill_to_assets: divide(row.goodwill, row.total_assets),
  };
}

test('all annual ratios and three-year window changes reproduce from unrounded statements', () => {
  const raw = unique(finances, yearKey);
  const chart = unique(load('ratios'), yearKey);
  const windows = unique(load('pre_post'), r => r.ticker + '/' + r.metric);
  const calculated = new Map();
  assert.equal(chart.size, raw.size);
  for (const [key, r] of raw) {
    const plotted = chart.get(key);
    assert.ok(plotted, key);
    for (const [name, value] of Object.entries(r)) assert.equal(plotted[name], value, key + '/' + name);
    const a = recompute(r, raw.get(`${r.ticker}/${r.fiscal_year - 1}`));
    for (const [name, value] of Object.entries(a)) match(plotted[name], value, key + '/' + name);
    delete a.revenue_growth;
    calculated.set(key, { ...a, revenue_cagr: r.revenue });
  }
  for (const d of deals) {
    const e = d.event_year;
    assert.equal(d.pre_years, `${e - 3}-${e - 1}`);
    assert.equal(d.post_years, `${e + 1}-${e + 3}`);
    const at = offset => calculated.get(d.ticker + '/' + (e + offset));
    for (const metric of Object.keys(at(0))) {
      const key = d.ticker + '/' + metric;
      function mean(offsets) {
        const observations = offsets.map(i => at(i)[metric]);
        if (observations.every(v => v === '')) return '';
        assert.ok(observations.every(Number.isFinite), key);
        return observations.reduce((a, b) => a + b, 0) / 3;
      }
      const pre = mean([-3, -2, -1]), post = mean([1, 2, 3]);
      // The two windows have midpoints four years apart.
      const change = pre === '' || post === '' ? '' :
        metric === 'revenue_cagr' ? (post / pre) ** 0.25 - 1 : post - pre;
      for (const [k, v] of Object.entries({ pre, post, change })) match(windows.get(key)[k], v, key + '/' + k);
      windows.delete(key);
    }
  }
  assert.equal(windows.size, 0);
});

test('share prices cover both announcement dates and reproduce close-to-close returns', () => {
  const prices = load('share_prices');
  assert.equal(prices.length, 1253);
  for (const [i, row] of prices.entries()) {
    validDate(row.date);
    if (i) assert.ok(prices[i - 1].date < row.date);
    for (const k of ['TTWO', 'U', 'SP500']) assert.ok(Number.isFinite(row[k]) && row[k] > 0);
  }
  for (const symbol of ['TTWO', 'U']) {
    const deal = deals.find(r => r.ticker === symbol);
    const i = prices.findIndex(r => r.date === deal.announced);
    assert.ok(i > 0);
    const change = 100 * (prices[i][symbol] / prices[i - 1][symbol] - 1);
    assert.equal(Number(change.toFixed(1)), deal.acquirer_announcement_day_return_pct);
  }
});

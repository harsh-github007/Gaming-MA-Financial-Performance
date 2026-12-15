import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../assets/data.js';
import { paired } from '../assets/robustness.js';

const read = name => parseCSV(readFileSync(new URL(`../data/${name}.csv`, import.meta.url), 'utf8'));
const near = (actual, expected, eps=1e-9) => assert.ok(Math.abs(actual-expected) < eps,
  `${actual} vs ${expected}`);
const sample = () => {
  const deals = ['A','B','C'].map(ticker => ({ticker, event_year: 2020}));
  const ratios = deals.flatMap(({ticker}, j) => [10,20,90,40,50].map((x, i) =>
    ({ticker, fiscal_year: 2018+i, revenue:100, operating_income:x*(j+1),
      goodwill_impairment:i === 3 ? 12 : ''})));
  return {deals, ratios};
};

test('paired windows give equal firm weights and exclude fiscal year zero by default', () => {
  const data = sample();
  const {mean, median, negative, low, high, rows} = paired(data, 'operating_margin', 2);
  const a = rows[0];
  assert.deepEqual(a.preYears, [2018,2019]);
  assert.deepEqual(a.postYears, [2021,2022]);
  near(a.pre, 15);
  near(a.post, 45);
  near(a.change, 30);
  near(a.without, 75);
  near(mean, 60);
  near(median, 60);
  assert.equal(negative, 0);
  near(low, 45);
  near(high, 75);
  const event = paired(data, 'operating_margin', 2, true).rows[0];
  near(event.pre, a.pre);
  near(event.post, 60);
  assert.deepEqual(event.postYears, [2020,2021,2022]);
});

test('year omission never empties a period or moves the event', () => {
  const data = sample();
  const a = paired(data, 'operating_margin', 2).rows[0];
  assert.deepEqual(a.omissions.map(x => x.year), [2018,2019,2021,2022]);
  near(a.low, 25);
  near(a.high, 35);
  const b = paired(data, 'operating_margin', 1).rows[0];
  assert.equal(b.low, null);
  assert.equal(b.high, null);
  assert.deepEqual(b.omissions, []);
  const c = paired(data, 'operating_margin', 1, true).rows[0];
  assert.deepEqual(c.omissions.map(x => x.year), [2020, 2021]);
  near(c.low, 20);
  near(c.high, 70);
});

test('an add-back changes the annual numerator before averaging', () => {
  const data = sample();
  data.ratios[3].revenue = 200;
  const base = paired(data, 'operating_margin', 2);
  const adjusted = paired(data, 'operating_margin_ex_impairment', 2);
  near(adjusted.rows[0].change-base.rows[0].change, 3);
  near(adjusted.rows[1].change-base.rows[1].change, 6);
  assert.equal(data.ratios[3].operating_income, 40);
});

test('missing or duplicate years, invalid dates and zero denominators fail explicitly', () => {
  const data = sample();
  assert.throws(() => paired(data, 'operating_margin', 4), RangeError);
  assert.throws(() => paired(data, 'other', 1), RangeError);
  assert.throws(() => paired(data), /Missing/);
  data.ratios.push(data.ratios[0]);
  assert.throws(() => paired(data, 'operating_margin', 2), /Duplicate/);
  data.ratios.pop();
  data.ratios[0].revenue = 0;
  assert.throws(() => paired(data, 'operating_margin', 2), /Invalid/);
  data.deals[0].event_year = '2019';
  assert.throws(() => paired(data, 'operating_margin', 2), /event year/);
});

test('all five three-year contrasts reproduce the stored pre-post table within CSV rounding', () => {
  const panel = {deals:read('deals'), ratios:read('ratios')};
  const baseline = read('pre_post');
  for (const metric of ['operating_margin', 'operating_margin_ex_impairment', 'net_margin', 'roa', 'ocf_to_assets']) {
    const calc = paired(panel, metric);
    for (const r of calc.rows) {
      const b = baseline.find(x => x.ticker === r.ticker && x.metric === metric);
      for (const key of ['pre', 'post', 'change']) near(r[key], 100*b[key], .005001);
      near((calc.rows.length-1)*r.without+r.change, calc.rows.length*calc.mean);
    }
  }
});

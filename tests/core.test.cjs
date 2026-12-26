const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync(new URL('../app.js', `file://${__filename}`), 'utf8');
const snippets = [
  source.match(/const validISO=.*?;\n/)[0],
  source.match(/const fromISO=.*?;\n/)[0],
  source.match(/const daysBetween=.*?;\n/)[0],
  source.match(/const addDays=.*?;\n/)[0],
  source.match(/function durationBreakdown\(a,b\)\{.*?\n/)[0],
  source.match(/function ageOn\(dob,on\)\{.*?\n/)[0],
  source.match(/function fridayCountBetween\(start,end\)\{.*?\n/)[0],
].join('\n');
const ctx = vm.createContext({ Date, Math, today: () => '2026-12-26' });
vm.runInContext(`${snippets}\nthis.calc={validISO,fromISO,daysBetween,addDays,durationBreakdown,ageOn,fridayCountBetween};`, ctx);
const calc = ctx.calc;

test('inclusive calendar count handles leap day', () => {
  assert.equal(calc.daysBetween('2024-02-28', '2024-02-29'), 2);
  assert.equal(calc.daysBetween('2024-02-29', '2024-02-29'), 1);
});

test('date addition crosses month and leap-year boundaries', () => {
  assert.equal(calc.addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(calc.addDays('2024-02-29', 1), '2024-03-01');
});

test('calendar duration reports years, months, and remaining days', () => {
  assert.deepEqual({ ...calc.durationBreakdown('2023-01-31', '2024-03-01') }, { years: 1, months: 1, days: 1 });
});

test('age on selected maturity date does not assume a maturity age', () => {
  assert.equal(calc.ageOn('2000-12-27', '2020-12-26'), 19);
  assert.equal(calc.ageOn('2000-12-26', '2020-12-26'), 20);
  assert.equal(calc.ageOn('2020-01-01', '2019-12-31'), null);
});

test('calendar month conversion clamps month ends and uses exact elapsed days', () => {
  const monthSource = source.match(/function monthDays\(unit,amount\)\{.*?\n/)[0];
  const monthCtx = vm.createContext({ Date, Math, Number, today: () => '2026-03-31' });
  vm.runInContext(`${snippets}\n${monthSource}\nthis.monthDays=monthDays;`, monthCtx);
  assert.equal(monthCtx.monthDays('months', 1), 31);
  assert.equal(monthCtx.monthDays('years', 1), 365);
  assert.equal(monthCtx.monthDays('prayers', 12), 12);
});

test('date validation rejects impossible ISO calendar dates', () => {
  assert.equal(calc.validISO('2026-02-29'), false);
  assert.equal(calc.validISO('2024-02-29'), true);
  assert.equal(Number.isNaN(calc.daysBetween('invalid', '2026-12-26')), true);
});

test('Friday count is inclusive and respects the selected period', () => {
  assert.equal(calc.fridayCountBetween('2026-12-24', '2026-12-26'), 1);
  assert.equal(calc.fridayCountBetween('2026-12-25', '2026-12-25'), 1);
  assert.equal(calc.fridayCountBetween('2026-12-26', '2026-12-26'), 0);
});

test('age calculation stays exact on birthday and prior day', () => {
  assert.equal(calc.ageOn('2003-05-16', '2017-05-15'), 13);
  assert.equal(calc.ageOn('2003-05-16', '2017-05-16'), 14);
});
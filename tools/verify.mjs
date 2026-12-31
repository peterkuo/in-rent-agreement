import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="IN"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msTdsVal"/);
  assert.match(html, /id="msMtaCapVal"/);
  assert.match(html, /id="msUpfrontVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + hi + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const hiKeys = Object.keys(messages.hi).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(hiKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.hi[field], `Missing hi.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.hi[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: Case 4 commercial 6m MTA cap & Case 5 no-PAN 20% Sec 206AA capped by Sec 194-IB(4)', () => {
  const case1 = calc.computeInRentAgreement({ ...BASE_DEFAULTS, monthlyRentInr: '50000.00' }, { evaluationDate: '2026-06-01' });
  assert.equal(case1.ok, true);
  assert.equal(case1.tdsApplicable, false);
  assert.equal(case1.tds194IbInr, 0);
  assert.equal(case1.mtaDepositCapInr, 10000000);

  const case4 = calc.computeInRentAgreement({ ...BASE_DEFAULTS, monthlyRentInr: '100000.00', propertyCategory: 'commercial', depositMonths: '6' }, { evaluationDate: '2026-06-01' });
  assert.equal(case4.ok, true);
  assert.equal(case4.mtaCapMonths, 6);
  assert.equal(case4.mtaDepositCapInr, 60000000, 'Commercial rent INR 1,00,000/mo must have 6-month MTA cap = INR 6,00,000');
  assert.equal(case4.exceedsMtaCap, false);

  const case5 = calc.computeInRentAgreement({ ...BASE_DEFAULTS, monthlyRentInr: '60000.00', leaseMonths: '12', landlordPanProvided: 'false' }, { evaluationDate: '2026-06-01' });
  assert.equal(case5.ok, true);
  assert.equal(case5.tdsRatePct, 20);
  assert.equal(case5.rawTdsInr, 14400000, '20% raw TDS on INR 7,20,000 = INR 1,44,000');
  assert.equal(case5.tdsCappedByLastMonth, true);
  assert.equal(case5.tds194IbInr, 6000000, 'Sec 194-IB(4) caps no-PAN TDS at last month rent INR 60,000');
  assert.equal(case5.netLastMonthRentInr, 0);

  const case6 = calc.computeInRentAgreement({ ...BASE_DEFAULTS, monthlyRentInr: '60000.00', leaseMonths: '3', landlordPanProvided: 'false' }, { evaluationDate: '2026-06-01' });
  assert.equal(case6.ok, true);
  assert.equal(case6.tdsCappedByLastMonth, false);
  assert.equal(case6.tds194IbInr, 3600000, '3m no-PAN 20% TDS = INR 36,000 (< last month rent INR 60,000)');
});

test('All 34 independent-hand-calculation Oracles match BOTH computeInRentAgreement AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeInRentAgreement(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal INR, out-of-range months, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, monthlyRentInr: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentInr: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentInr: '10000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentInr: '60,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyRentInr: '60000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, leaseMonths: '0' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, leaseMonths: '13' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, leaseMonths: '11.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyCategory: 'industrial' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, landlordPanProvided: 'yes' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, depositMonths: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, depositMonths: '13' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualEscalationPct: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualEscalationPct: '21' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2024-09-30'],
    [{ ...BASE_DEFAULTS }, '2027-04-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeInRentAgreement(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('in-rent-agreement', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/in-rent-agreement/');
  assert.equal(shell.getCleanShareUrl('in-rent-agreement', { protocol: 'https:', origin: 'https://example.test', pathname: '/in-rent-agreement/' }), 'https://example.test/in-rent-agreement/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, propertyCategory: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeInRentAgreement(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});

'use strict';

// India 11-Month Leave & License / Residential Rental constants (2025-2026).
// Monetary values are in INR internally.
const CITIES = Object.freeze({
  mh: {
    id: 'mh',
    code: 'MH',
    defaultDepositMonths: 3,
    minDepositMonths: 2,
    maxDepositMonths: 6,
    defaultEscalation: 5,
    stampMethod: 'mh36a',
    regFee11m: 1000,
    regFee12m: 1000,
    mandatoryReg11m: true,
    mtaCapMonths: 2
  },
  ka: {
    id: 'ka',
    code: 'KA',
    defaultDepositMonths: 6,
    minDepositMonths: 2,
    maxDepositMonths: 10,
    defaultEscalation: 5,
    stampMethod: 'ka30',
    regFee11m: 0,
    regFee12m: 1000,
    mandatoryReg11m: false,
    mtaCapMonths: 2
  },
  dl: {
    id: 'dl',
    code: 'DL',
    defaultDepositMonths: 2,
    minDepositMonths: 1,
    maxDepositMonths: 4,
    defaultEscalation: 10,
    stampMethod: 'dl35',
    regFee11m: 0,
    regFee12m: 1100,
    mandatoryReg11m: false,
    mtaCapMonths: 2
  },
  tg: {
    id: 'tg',
    code: 'TG',
    defaultDepositMonths: 2,
    minDepositMonths: 2,
    maxDepositMonths: 5,
    defaultEscalation: 5,
    stampMethod: 'tg31',
    regFee11m: 0,
    regFee12m: 500,
    mandatoryReg11m: false,
    mtaCapMonths: 2
  },
  tn: {
    id: 'tn',
    code: 'TN',
    defaultDepositMonths: 6,
    minDepositMonths: 3,
    maxDepositMonths: 10,
    defaultEscalation: 5,
    stampMethod: 'tn35',
    regFee11m: 500,
    regFee12m: 1000,
    mandatoryReg11m: true,
    mtaCapMonths: 2
  }
});

const CHECKLIST_ITEMS = Object.freeze([
  { id: 'in-pan', phase: 'movein' },
  { id: 'in-estamp', phase: 'movein' },
  { id: 'in-inventory', phase: 'movein' },
  { id: 'in-meters', phase: 'movein' },
  { id: 'in-society', phase: 'movein' },
  { id: 'in-paint', phase: 'movein' },
  { id: 'out-notice', phase: 'moveout' },
  { id: 'out-bills', phase: 'moveout' },
  { id: 'out-gatepass', phase: 'moveout' },
  { id: 'out-joint', phase: 'moveout' },
  { id: 'out-keys', phase: 'moveout' },
  { id: 'out-refund', phase: 'moveout' }
]);

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const city = Object.hasOwn(CITIES, input.city) ? input.city : 'ka';
  const preset = CITIES[city];
  const monthlyRent = Math.round(clampNumber(input.monthlyRent, 3000, 500000, 35000));
  const depositMonths = Math.round(clampNumber(input.depositMonths, 1, 10, preset.defaultDepositMonths));
  const escalationPct = Math.round(clampNumber(input.escalationPct, 5, 10, preset.defaultEscalation));
  const termMonths = Number(input.termMonths) === 12 ? 12 : 11;
  const activePhase = input.activePhase === 'moveout' ? 'moveout' : 'movein';
  const checks = {};
  if (input.checks && typeof input.checks === 'object' && !Array.isArray(input.checks)) {
    for (const item of CHECKLIST_ITEMS) {
      if (input.checks[item.id] === true) checks[item.id] = true;
    }
  }
  return { city, monthlyRent, depositMonths, escalationPct, termMonths, activePhase, checks };
}

function computeStampDuty(cityId, monthlyRent, depositAmount, termMonths) {
  const totalRent = monthlyRent * termMonths;
  switch (cityId) {
    case 'mh': {
      // Maharashtra Stamp Act Art. 36A (Leave & License): 0.25% of (total rent + 10% p.a. notional interest on refundable deposit), rounded up to ₹100.
      const notionalInterest = 0.10 * depositAmount * (termMonths / 12);
      const raw = (totalRent + notionalInterest) * 0.0025;
      return Math.max(100, Math.ceil(raw / 100) * 100);
    }
    case 'ka': {
      // Karnataka Stamp Act Art. 30 (lease <= 1 year): 0.5% of total annual rent, min ₹500 (unregistered 11m practice also uses ₹500 e-stamp).
      return Math.max(500, Math.round(totalRent * 0.005));
    }
    case 'dl': {
      // Delhi Stamp Act Art. 35 (lease <= 1 year): 2% of average annual rent for formal lease; market 11m unregistered practice often ₹100-₹500 e-stamp.
      const avgAnnualRent = monthlyRent * 12;
      return Math.max(100, Math.round(avgAnnualRent * 0.02));
    }
    case 'tg': {
      // Telangana Stamp Act Art. 31 (lease <= 1 year): 0.4% of total rent.
      return Math.max(100, Math.round(totalRent * 0.004));
    }
    case 'tn': {
      // Tamil Nadu Stamp Act Art. 35 (lease <= 1 year): 1% of total rent.
      return Math.max(100, Math.round(totalRent * 0.01));
    }
    default:
      return 500;
  }
}

function computeAgreement(config) {
  const cfg = normalizeConfig(config);
  const cityMeta = CITIES[cfg.city];
  const depositAmount = cfg.monthlyRent * cfg.depositMonths;
  const termTotalRent = cfg.monthlyRent * cfg.termMonths;
  const stampDuty = computeStampDuty(cfg.city, cfg.monthlyRent, depositAmount, cfg.termMonths);
  const regFee = cfg.termMonths >= 12 ? cityMeta.regFee12m : cityMeta.regFee11m;
  const regMandatory = cfg.termMonths >= 12 || cityMeta.mandatoryReg11m;

  const upfrontTotal = cfg.monthlyRent + depositAmount + stampDuty + regFee;
  const year1Monthly = cfg.monthlyRent;
  const year2Monthly = Math.round(cfg.monthlyRent * (1 + cfg.escalationPct / 100));
  const year3Monthly = Math.round(year2Monthly * (1 + cfg.escalationPct / 100));
  const year2MonthlyDelta = year2Monthly - year1Monthly;

  const mtaCapAmount = cfg.monthlyRent * cityMeta.mtaCapMonths;
  const excessOverMta = Math.max(0, depositAmount - mtaCapAmount);

  // Income Tax Act Sec 194-IB: 2% TDS if monthly rent > ₹50,000 (effective Oct 1, 2024).
  const tdsApplies = cfg.monthlyRent > 50000;
  const tdsRatePct = 2;
  const tdsTotal = tdsApplies ? Math.round(termTotalRent * 0.02) : 0;

  const checkedCount = CHECKLIST_ITEMS.filter(item => cfg.checks[item.id] === true).length;

  return {
    config: cfg,
    cityMeta,
    depositAmount,
    termTotalRent,
    stampDuty,
    regFee,
    regMandatory,
    upfrontTotal,
    year1Monthly,
    year2Monthly,
    year3Monthly,
    year2MonthlyDelta,
    mtaCapAmount,
    excessOverMta,
    tdsApplies,
    tdsRatePct,
    tdsTotal,
    checkedCount,
    totalChecklist: CHECKLIST_ITEMS.length
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CITIES,
    CHECKLIST_ITEMS,
    normalizeConfig,
    computeStampDuty,
    computeAgreement
  };
}

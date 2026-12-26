'use strict';

const el = id => document.getElementById(id);
const storageKey = 'in-rent-agreement.language';
const stateKey = 'in-rent-agreement.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  city: 'ka',
  monthlyRent: 35000,
  depositMonths: 6,
  escalationPct: 5,
  termMonths: 11,
  activePhase: 'movein',
  checks: {}
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatInr(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'in-rent-agreement', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      }
    } catch {}
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function renderChart(res, t) {
  const svg = el('rentSvg');
  if (!svg) return;
  const nodes = [];
  const barX = 16;
  const barW = 568;
  const total = Math.max(1, res.upfrontTotal);
  const wRent = (res.config.monthlyRent / total) * barW;
  const wDep = (res.depositAmount / total) * barW;
  const wStamp = Math.max(4, ((res.stampDuty + res.regFee) / total) * barW);

  // Top stacked upfront bar
  nodes.push(svgEl('rect', { x: barX, y: 16, width: wRent, height: 22, rx: 4, fill: '#5b8270' }));
  nodes.push(svgEl('rect', { x: barX + wRent, y: 16, width: wDep, height: 22, fill: '#2f5746' }));
  nodes.push(svgEl('rect', { x: barX + wRent + wDep, y: 16, width: Math.max(4, barW - wRent - wDep), height: 22, rx: 4, fill: '#d9a441' }));

  const legendY = 55;
  const items = [
    { color: '#5b8270', label: `${t.heroBreakRent} ${Math.round((res.config.monthlyRent / total) * 100)}%`, x: 16 },
    { color: '#2f5746', label: `${t.bdDeposit} ${Math.round((res.depositAmount / total) * 100)}%`, x: 196 },
    { color: '#d9a441', label: `${t.heroBreakStamp} ${Math.max(1, Math.round(((res.stampDuty + res.regFee) / total) * 100))}%`, x: 406 }
  ];
  for (const item of items) {
    nodes.push(svgEl('rect', { x: item.x, y: legendY - 9, width: 10, height: 10, rx: 2, fill: item.color }));
    nodes.push(svgEl('text', { x: item.x + 15, y: legendY, fill: '#5b665e', 'font-size': 11.5 }, item.label));
  }

  // Divider
  nodes.push(svgEl('line', { x1: 16, y1: 70, x2: 584, y2: 70, stroke: '#e2e0d5', 'stroke-width': 1 }));

  // 3-Year Monthly Rent Escalation bars
  const maxY3 = Math.max(1, res.year3Monthly);
  const years = [
    { label: t.escY1, val: res.year1Monthly, y: 86, fill: '#5b8270' },
    { label: t.escY2, val: res.year2Monthly, y: 112, fill: '#2f5746' },
    { label: t.escY3, val: res.year3Monthly, y: 138, fill: '#252f28' }
  ];
  for (const yr of years) {
    nodes.push(svgEl('text', { x: 16, y: yr.y + 14, fill: '#5b665e', 'font-size': 12, 'font-weight': 600 }, yr.label));
    const trackX = 78;
    const maxW = 370;
    const bw = Math.max(24, (yr.val / maxY3) * maxW);
    nodes.push(svgEl('rect', { x: trackX, y: yr.y, width: maxW, height: 18, rx: 5, fill: '#ebe8dd' }));
    nodes.push(svgEl('rect', { x: trackX, y: yr.y, width: bw, height: 18, rx: 5, fill: yr.fill }));
    nodes.push(svgEl('text', { x: 460, y: yr.y + 14, fill: '#252f28', 'font-size': 12, 'font-weight': 700 }, formatInr(yr.val)));
  }

  svg.replaceChildren(...nodes);
}

function renderChecklist(res, t) {
  const list = el('checklistItems');
  if (!list) return;
  const rows = [];
  for (const item of CHECKLIST_ITEMS) {
    if (item.phase !== state.activePhase) continue;
    const done = state.checks[item.id] === true;
    const li = document.createElement('li');
    li.className = 'chk-row';
    li.dataset.done = String(done);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chk-btn';
    btn.setAttribute('role', 'checkbox');
    btn.setAttribute('aria-checked', String(done));
    btn.setAttribute('aria-label', t['item_' + item.id]);
    const box = document.createElement('span');
    box.className = 'chk-box';
    if (done) {
      const checkSvg = svgEl('svg', { class: 'chk-ico', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
      checkSvg.append(svgEl('polyline', { points: '20 6 9 17 4 12' }));
      box.append(checkSvg);
    }
    btn.append(box);

    const label = document.createElement('span');
    label.className = 'chk-text';
    label.textContent = t['item_' + item.id];

    const toggle = () => {
      const nextChecks = { ...state.checks };
      if (nextChecks[item.id]) delete nextChecks[item.id];
      else nextChecks[item.id] = true;
      state = normalizeConfig({ ...state, checks: nextChecks });
      saveState();
      render();
    };
    btn.onclick = e => {
      e.stopPropagation();
      toggle();
    };
    li.onclick = () => toggle();
    li.append(btn, label);
    rows.push(li);
  }
  list.replaceChildren(...rows);
  el('checklistProgress').textContent = t.checklistCount
    .replace('{done}', String(res.checkedCount))
    .replace('{total}', String(res.totalChecklist));
}

function render() {
  const t = messages[currentLang()];
  const res = computeAgreement(state);
  state = res.config;

  // Status pills
  const pill = el('statusPill');
  if (state.termMonths >= 12) {
    pill.dataset.status = 'alert';
    pill.textContent = t.status12m;
  } else if (res.cityMeta.mandatoryReg11m) {
    pill.dataset.status = 'warn';
    pill.textContent = t.statusMandatoryCity;
  } else {
    pill.dataset.status = 'safe';
    pill.textContent = t.statusExempt;
  }

  const tdsPill = el('tdsPill');
  tdsPill.dataset.tds = res.tdsApplies ? 'on' : 'off';
  tdsPill.textContent = res.tdsApplies ? t.tdsNotice : t.tdsOk;

  // Hero metrics
  el('upfrontValue').textContent = formatInr(res.upfrontTotal);
  el('hbRent').textContent = formatInr(state.monthlyRent);
  el('hbDepositLabel').textContent = t.heroBreakDeposit.replace('{m}', String(state.depositMonths));
  el('hbDeposit').textContent = formatInr(res.depositAmount);
  el('hbStampReg').textContent = formatInr(res.stampDuty + res.regFee);

  // Segmented active states
  for (const btn of document.querySelectorAll('[data-city]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.city === state.city));
  }
  for (const btn of document.querySelectorAll('[data-term]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.term) === state.termMonths));
  }
  for (const btn of document.querySelectorAll('[data-esc]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.esc) === state.escalationPct));
  }
  for (const btn of document.querySelectorAll('[data-phase]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.phase === state.activePhase));
  }

  // Inputs sync
  const rentInput = el('rent');
  if (document.activeElement !== rentInput) rentInput.value = String(state.monthlyRent);
  el('rentRange').value = String(Math.min(150000, Math.max(5000, state.monthlyRent)));

  const depInput = el('deposit');
  if (document.activeElement !== depInput) depInput.value = String(state.depositMonths);
  el('depositRange').value = String(state.depositMonths);
  el('mtaNote').textContent = t.depositMtaNote.replace('{mta}', res.mtaCapAmount.toLocaleString('en-IN'));
  el('escReadout').textContent = state.escalationPct + '%';

  // Breakdown
  el('bdDeposit').textContent = formatInr(res.depositAmount);
  el('bdStamp').textContent = formatInr(res.stampDuty);
  el('bdReg').textContent = formatInr(res.regFee);
  el('bdYear2Label').textContent = t.bdYear2.replace('{p}', String(state.escalationPct));
  el('bdYear2').textContent = formatInr(res.year2Monthly);

  const noteKey = 'stampNote' + state.city[0].toUpperCase() + state.city.slice(1);
  el('stampMethodNote').textContent = t[noteKey] || '';

  renderChart(res, t);
  renderChecklist(res, t);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-city]')) {
  btn.onclick = () => {
    const city = btn.dataset.city;
    const preset = CITIES[city];
    state = normalizeConfig({
      ...state,
      city,
      depositMonths: preset.defaultDepositMonths,
      escalationPct: preset.defaultEscalation
    });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-term]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, termMonths: Number(btn.dataset.term) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-esc]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, escalationPct: Number(btn.dataset.esc) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-phase]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, activePhase: btn.dataset.phase });
    saveState();
    render();
  };
}

function updateRent(next) {
  state = normalizeConfig({ ...state, monthlyRent: next });
  saveState();
  render();
}

el('rentDown').onclick = () => updateRent(state.monthlyRent - 2500);
el('rentUp').onclick = () => updateRent(state.monthlyRent + 2500);
el('rent').oninput = () => {
  const v = Number(el('rent').value);
  if (Number.isFinite(v) && v >= 3000) updateRent(v);
};
el('rent').onblur = () => { el('rent').value = String(state.monthlyRent); };
el('rentRange').oninput = () => updateRent(Number(el('rentRange').value));

function updateDeposit(next) {
  state = normalizeConfig({ ...state, depositMonths: next });
  saveState();
  render();
}

el('depositDown').onclick = () => updateDeposit(state.depositMonths - 1);
el('depositUp').onclick = () => updateDeposit(state.depositMonths + 1);
el('deposit').oninput = () => {
  const v = Number(el('deposit').value);
  if (Number.isFinite(v) && v >= 1) updateDeposit(v);
};
el('deposit').onblur = () => { el('deposit').value = String(state.depositMonths); };
el('depositRange').oninput = () => updateDeposit(Number(el('depositRange').value));

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeAgreement(state);
  const cityKey = 'city' + state.city[0].toUpperCase() + state.city.slice(1);
  const text = t.summaryTemplate
    .replace('{city}', t[cityKey])
    .replace('{term}', String(state.termMonths))
    .replace('{rent}', state.monthlyRent.toLocaleString('en-IN'))
    .replace('{depM}', String(state.depositMonths))
    .replace('{dep}', res.depositAmount.toLocaleString('en-IN'))
    .replace('{stampReg}', (res.stampDuty + res.regFee).toLocaleString('en-IN'))
    .replace('{upfront}', res.upfrontTotal.toLocaleString('en-IN'))
    .replace('{esc}', String(state.escalationPct))
    .replace('{y2}', res.year2Monthly.toLocaleString('en-IN'))
    .replace('{done}', String(res.checkedCount))
    .replace('{total}', String(res.totalChecklist));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state, checks: { ...state.checks } };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

el('clearChecks').onclick = () => {
  lastUndoSnapshot = { ...state, checks: { ...state.checks } };
  state = normalizeConfig({ ...state, checks: {} });
  saveState();
  render();
  showToast(messages[currentLang()].checksCleared, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

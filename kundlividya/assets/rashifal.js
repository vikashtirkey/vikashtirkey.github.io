// rashifal.js - today's Moon transit for the 12 rashis, from a precomputed
// table (assets/moon-table.json). No network calls, no tracking.

import { RASHI } from './core.js';
import { RASHI_INFO, MOON_HOUSE_TEXT } from './rashi-data.js';

const ORDINAL = ['पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
const WEEKDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

function istToday() {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
  return fmt.format(new Date()); // YYYY-MM-DD
}

function hhmm(min) {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

function weekdayOf(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return WEEKDAYS[dt.getUTCDay()];
}

function hindiDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  return `${d} ${months[m - 1]} ${y}`;
}

function segmentsAt(segs, minute) {
  let current = segs[0];
  for (const s of segs) {
    if (s[0] <= minute) current = s;
  }
  return current[1];
}

async function loadTable() {
  const url = new URL('./moon-table.json', import.meta.url);
  const res = await fetch(url);
  if (!res.ok) throw new Error('moon-table load failed');
  return res.json();
}

function cardFor(index, day, moonSign, changeNote) {
  const info = RASHI_INFO[index];
  const house = ((moonSign - index + 12) % 12) + 1;
  const text = MOON_HOUSE_TEXT[house - 1];
  return `
  <article class="rashi-card">
    <h3><a href="${indexLink(index)}">${info.name}</a> <span class="small">(${info.en})</span></h3>
    <p class="small">स्वामी ${info.lord} · तत्व ${info.tatva} · चिह्न ${info.chinh}</p>
    <p><strong>चंद्रमा आपकी राशि से ${ORDINAL[house - 1]} भाव में।</strong> ${text}</p>
    ${changeNote ? `<p class="small">${changeNote}</p>` : ''}
  </article>`;
}

let ROOT = '.';
function indexLink(i) {
  return `${ROOT}/rashi/${RASHI_EN_SLUG[i]}.html`;
}

export const RASHI_EN_SLUG = [
  'mesh', 'vrishabh', 'mithun', 'kark', 'simha', 'kanya',
  'tula', 'vrishchik', 'dhanu', 'makar', 'kumbh', 'meen',
];

async function main() {
  const body = document.body;
  ROOT = body.dataset.root || '.';
  const focus = body.dataset.rashi ? Number(body.dataset.rashi) : null;

  const todayEl = document.getElementById('today-line');
  const gridEl = document.getElementById('rashi-grid');
  const focusEl = document.getElementById('rashi-focus');

  let table;
  try {
    table = await loadTable();
  } catch (e) {
    if (todayEl) todayEl.textContent = 'आज का गोचर अभी लोड नहीं हो सका।';
    return;
  }

  const iso = istToday();
  const day = table.days.find((d) => d.d === iso);

  if (!day) {
    if (todayEl) {
      todayEl.innerHTML = `आज (${hindiDate(iso)}) का गोचर इस तालिका में नहीं है। तालिका ${table.from} से ${table.to} तक की है — इसे <code>node tools/gen-moon-table.mjs</code> से बढ़ाया जा सकता है।`;
    }
    if (gridEl) gridEl.innerHTML = '';
    return;
  }

  const nowMin = (() => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour').value);
    const m = Number(parts.find((p) => p.type === 'minute').value);
    return h * 60 + m;
  })();

  const signNow = segmentsAt(day.s, nowMin);
  const nakNow = segmentsAt(day.n, nowMin);
  const signChanges = day.s.slice(1);
  const nakChanges = day.n.slice(1);

  const changeText = (list, names) => list.map(([min, idx]) => `${hhmm(min)} पर ${names[idx]}`).join(', ');
  const nakChangeText = (list) => list.map(([min, idx]) => `${hhmm(min)} पर ${NAK_NAMES[idx]} नक्षत्र शुरू होगा`).join(', ');

  if (todayEl) {
    todayEl.innerHTML = `
      <strong>${hindiDate(iso)}, ${weekdayOf(iso)}</strong> · भारतीय समय (IST)<br>
      अभी चंद्रमा <strong>${RASHI[signNow]}</strong> राशि में हैं${signChanges.length ? ` (आज ${changeText(signChanges, RASHI)} में प्रवेश)` : ''}।
      ${nakChanges.length ? `${nakChangeText(nakChanges)}।` : ''}
    `;
  }

  const note = signChanges.length
    ? `आज ${changeText(signChanges, RASHI)} में चंद्रमा जाने पर भाव बदल जाएगा; नीचे का पाठ दिन के पहले हिस्से का है।`
    : '';

  if (focus !== null && focusEl) {
    focusEl.innerHTML = cardFor(focus, day, signNow, note);
  }

  if (gridEl) {
    gridEl.innerHTML = RASHI_INFO.map((_, i) => cardFor(i, day, signNow, '')).join('');
  }
}

const NAK_NAMES = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
  'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती',
];

main();

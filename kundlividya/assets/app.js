// app.js - the free kundli form on kundli.html.

import { initEngine, computeKundli } from './engine.js';
import { CITIES, WORLD_CITIES } from './cities.js';
import { renderKundli, esc } from './render.js';
import { track } from './analytics.js';

const form = document.getElementById('kundli-form');
const citySelect = document.getElementById('place');
const statusEl = document.getElementById('engine-status');
const resultEl = document.getElementById('result');
const errorEl = document.getElementById('form-error');
const submitBtn = document.getElementById('submit-btn');
const manualBox = document.getElementById('manual-location');

let engineState = 'loading'; // loading | ready | failed

function setStatus(text, ok) {
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.classList.toggle('ok', !!ok);
}

function fillCities() {
  const inGroup = document.createElement('optgroup');
  inGroup.label = 'भारत';
  for (const c of CITIES) {
    const o = document.createElement('option');
    o.value = `in:${c.h}`;
    o.textContent = `${c.h} — ${c.s}`;
    o.dataset.lat = c.lat;
    o.dataset.lon = c.lon;
    o.dataset.tz = c.tz;
    o.dataset.name = c.h;
    o.dataset.sub = c.s;
    inGroup.appendChild(o);
  }
  const worldGroup = document.createElement('optgroup');
  worldGroup.label = 'भारत के बाहर';
  for (const c of WORLD_CITIES) {
    const o = document.createElement('option');
    o.value = `wd:${c.h}`;
    o.textContent = `${c.h} — ${c.s}`;
    o.dataset.lat = c.lat;
    o.dataset.lon = c.lon;
    o.dataset.tz = c.tz;
    o.dataset.name = c.h;
    o.dataset.sub = c.s;
    worldGroup.appendChild(o);
  }
  const manual = document.createElement('option');
  manual.value = 'manual';
  manual.textContent = 'अन्य जगह (अक्षांश-देशांतर खुद भरें)';

  citySelect.appendChild(inGroup);
  citySelect.appendChild(worldGroup);
  citySelect.appendChild(manual);
}

function syncManual() {
  const isManual = citySelect.value === 'manual';
  manualBox.hidden = !isManual;
  for (const el of manualBox.querySelectorAll('input')) el.required = isManual;
}

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.add('show');
  errorEl.focus();
}

function clearError() {
  errorEl.classList.remove('show');
  errorEl.textContent = '';
}

async function boot() {
  fillCities();
  citySelect.addEventListener('change', syncManual);
  syncManual();
  setStatus('गणना इंजन लोड हो रहा है… (एक बार, लगभग 3 MB)');
  submitBtn.disabled = true;
  try {
    await initEngine();
    engineState = 'ready';
    setStatus('गणना इंजन तैयार है। जन्म विवरण भरें।', true);
    submitBtn.disabled = false;
  } catch (err) {
    engineState = 'failed';
    setStatus('गणना इंजन लोड नहीं हो सका। इंटरनेट जाँचकर पेज फिर से खोलें।');
    submitBtn.disabled = false;
    console.error(err);
  }
}

form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  clearError();

  if (engineState === 'loading') {
    showError('गणना इंजन अभी लोड हो रहा है। कुछ सेकंड बाद फिर से दबाएँ।');
    return;
  }
  if (engineState === 'failed') {
    showError('गणना इंजन लोड नहीं हुआ। इंटरनेट जाँचकर पेज फिर से खोलें।');
    return;
  }

  const dateVal = document.getElementById('birth-date').value;
  const timeVal = document.getElementById('birth-time').value;
  if (!dateVal || !timeVal) {
    showError('जन्म तिथि और जन्म समय दोनों भरें।');
    return;
  }
  const [y, m, d] = dateVal.split('-').map(Number);
  const [hh, mm] = timeVal.split(':').map(Number);
  if (!y || y < 1801 || y > 2398) {
    showError('जन्म वर्ष 1801 से 2398 के बीच होना चाहिए (हमारे पास इसी अवधि का ग्रह डेटा है)।');
    return;
  }

  let lat; let lon; let zone = null; let placeLabel; let placeSub; let manualOffset = false; let offsetMinutes = 330;

  if (citySelect.value === 'manual') {
    lat = Number(document.getElementById('lat').value);
    lon = Number(document.getElementById('lon').value);
    offsetMinutes = Number(document.getElementById('tz-offset').value);
    manualOffset = true;
    placeLabel = document.getElementById('place-name').value.trim() || 'अपनी जगह';
    placeSub = '';
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      showError('अक्षांश -90 से 90 के बीच डालें (भारत के लिए लगभग 8 से 35)।');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      showError('देशांतर -180 से 180 के बीच डालें (भारत के लिए लगभग 68 से 97)।');
      return;
    }
    if (!Number.isFinite(offsetMinutes) || offsetMinutes < -720 || offsetMinutes > 840) {
      showError('समय क्षेत्र मिनटों में डालें, जैसे भारत के लिए 330।');
      return;
    }
  } else {
    const opt = citySelect.selectedOptions[0];
    lat = Number(opt.dataset.lat);
    lon = Number(opt.dataset.lon);
    zone = opt.dataset.tz;
    placeLabel = opt.dataset.name;
    placeSub = opt.dataset.sub;
  }

  let kundli;
  try {
    kundli = computeKundli({ year: y, month: m, day: d, hour: hh, minute: mm, zone, lat, lon, placeLabel, placeSub, manualOffset, offsetMinutes });
  } catch (err) {
    if (String(err.message) === 'YEAR_RANGE') {
      showError('जन्म वर्ष 1801 से 2398 के बीच होना चाहिए (हमारे पास इसी अवधि का ग्रह डेटा है)।');
    } else {
      showError('गणना में गड़बड़ी हुई। विवरण जाँचकर फिर दबाएँ।');
      console.error(err);
    }
    return;
  }

  resultEl.innerHTML = renderKundli(kundli);
  resultEl.hidden = false;

  const printBtn = document.getElementById('print-btn');
  if (printBtn) printBtn.hidden = false;

  const h = resultEl.querySelector('h2');
  if (h) {
    h.setAttribute('tabindex', '-1');
    h.focus();
  }
  resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // Keep the numbers reachable for a paid-report order without retyping.
  window.__lastKundli = kundli;
  track('kundli_bani', { rashi: kundli.grahas.find((g) => g.key === 'moon').signName, nak: kundli.dasha.nakName });
  const orderLink = document.getElementById('order-link');
  if (orderLink) {
    const msg = `नमस्ते, मुझे Kundli Vidya की ₹99 वाली विस्तृत रिपोर्ट चाहिए।\n`
      + `जन्म तिथि: ${kundli.input.dateISO}\n`
      + `जन्म समय: ${kundli.input.timeStr}\n`
      + `जगह: ${kundli.input.placeLabel}\n`
      + `राशि: ${kundli.grahas.find((g) => g.key === 'moon').signName}\n`
      + `नक्षत्र: ${kundli.dasha.nakName} (चरण ${kundli.grahas.find((g) => g.key === 'moon').pada})`;
    orderLink.href = `https://wa.me/${orderLink.dataset.phone}?text=${encodeURIComponent(msg)}`;
  }
});

const printBtn = document.getElementById('print-btn');
if (printBtn) printBtn.addEventListener('click', () => window.print());

document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href*="wa.me"]');
  if (a) track('whatsapp_click', { page: location.pathname });
});

boot();

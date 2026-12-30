// Precomputes the Moon's sign and nakshatra for every IST day, so the daily
// rashifal page opens instantly without loading the 3 MB calculation engine.
// Run again when the table runs out:  node tools/gen-moon-table.mjs
import fs from 'node:fs';
import { initEngine } from '../assets/engine.js';
import * as C from '../assets/core.js';

const swe = await initEngine();
const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;

const START = { y: 2026, m: 11, d: 15 };
const DAYS = 1600; // ~4.4 years

function moonLonAt(jd) {
  return swe.calc_ut(jd, swe.SE_MOON, flags)[0];
}

const days = [];
for (let i = 0; i < DAYS; i += 1) {
  const base = C.julianDay(START.y, START.m, START.d, 0) + i;
  const dt = C.jdToDate(base + 5.5 / 24); // IST calendar date for this day
  const startJd = base - 5.5 / 24; // 00:00 IST in UT

  const signSeg = [];
  const nakSeg = [];
  let lastSign = null;
  let lastNak = null;

  for (let m = 0; m <= 1440; m += 5) {
    const lon = moonLonAt(startJd + m / 1440);
    const s = C.signIndex(lon);
    const n = C.nakshatraIndex(lon);
    if (s !== lastSign) {
      if (lastSign !== null) {
        // refine to the minute between m-5 and m
        let lo = m - 5; let hi = m;
        while (hi - lo > 1) {
          const mid = Math.floor((lo + hi) / 2);
          if (C.signIndex(moonLonAt(startJd + mid / 1440)) === lastSign) lo = mid; else hi = mid;
        }
        signSeg.push([hi, s]);
      } else {
        signSeg.push([0, s]);
      }
      lastSign = s;
    }
    if (n !== lastNak) {
      if (lastNak !== null) {
        let lo = m - 5; let hi = m;
        while (hi - lo > 1) {
          const mid = Math.floor((lo + hi) / 2);
          if (C.nakshatraIndex(moonLonAt(startJd + mid / 1440)) === lastNak) lo = mid; else hi = mid;
        }
        nakSeg.push([hi, n]);
      } else {
        nakSeg.push([0, n]);
      }
      lastNak = n;
    }
  }

  const iso = `${dt.year}-${String(dt.month).padStart(2, '0')}-${String(dt.day).padStart(2, '0')}`;
  days.push({ d: iso, s: signSeg, n: nakSeg });
}

const out = {
  note: 'चंद्रमा की राशि और नक्षत्र, भारतीय समय (IST) के हिसाब से। हर जोड़ी [मिनट, सूचकांक] है; मिनट दिन के 00:00 से गिने गए हैं।',
  from: days[0].d,
  to: days[days.length - 1].d,
  days,
};
fs.writeFileSync(new URL('../assets/moon-table.json', import.meta.url), JSON.stringify(out));
console.log('days', days.length, out.from, 'to', out.to);
console.log('sample', JSON.stringify(days[0]), JSON.stringify(days[30]));
const size = fs.statSync(new URL('../assets/moon-table.json', import.meta.url)).size;
console.log('bytes', size);

// core.js - pure Vedic astrology helpers. No dependencies, no DOM.
// Everything here takes longitudes in degrees and returns plain objects, so the
// same code runs in the browser, in Node (build scripts) and in tests.

export const RASHI = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन',
];
export const RASHI_EN = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];
export const RASHI_LORD = [
  'मंगल', 'शुक्र', 'बुध', 'चंद्र', 'सूर्य', 'बुध',
  'शुक्र', 'मंगल', 'गुरु', 'शनि', 'शनि', 'गुरु',
];

export const NAKSHATRA = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती',
];

// Grahas in the traditional order used for display.
export const GRAHA_KEYS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
export const GRAHA_NAME = {
  sun: 'सूर्य', moon: 'चंद्र', mars: 'मंगल', mercury: 'बुध', jupiter: 'गुरु',
  venus: 'शुक्र', saturn: 'शनि', rahu: 'राहु', ketu: 'केतु',
};
export const GRAHA_ABBR = {
  sun: 'सू', moon: 'चं', mars: 'मं', mercury: 'बु', jupiter: 'गु',
  venus: 'शु', saturn: 'श', rahu: 'रा', ketu: 'के',
};
export const GRAHA_EN = {
  sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter',
  venus: 'Venus', saturn: 'Saturn', rahu: 'Rahu', ketu: 'Ketu',
};

// Vimshottari: nine lords, 120 years, in the order the cycle repeats.
export const VIM_ORDER = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];
export const VIM_YEARS = {
  ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17,
};
// Sidereal year length used for dasha arithmetic (the usual choice in
// Vedic software; 365.2425 days).
export const DASHA_YEAR_DAYS = 365.2425;

export const TITHI_NAMES = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी',
  'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी',
];
export const YOGA_NAMES = [
  'विष्कम्भ', 'प्रीति', 'आयुष्मान', 'सौभाग्य', 'शोभन', 'अतिगण्ड', 'सुकर्मा', 'धृति', 'शूल',
  'गण्ड', 'वृद्धि', 'ध्रुव', 'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतिपात', 'वरीयान',
  'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल', 'ब्रह्म', 'इन्द्र', 'वैधृति',
];

export const WEEKDAY = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

const D2R = Math.PI / 180;
const norm360 = (x) => ((x % 360) + 360) % 360;

export function signIndex(lon) {
  return Math.floor(norm360(lon) / 30) % 12;
}
export function degInSign(lon) {
  return norm360(lon) % 30;
}
export function nakshatraIndex(lon) {
  return Math.floor(norm360(lon) / (360 / 27)) % 27;
}
export function nakshatraPada(lon) {
  return Math.floor(norm360(lon) / (360 / 108)) % 4 + 1;
}
export function navamsaSign(lon) {
  return Math.floor(norm360(lon) / (30 / 9)) % 12;
}
export function nakshatraLord(nak) {
  return VIM_ORDER[nak % 9];
}

// "27°59′21″"
export function dms(lon, seconds = true) {
  const inSign = degInSign(lon);
  let d = Math.floor(inSign);
  const mFull = (inSign - d) * 60;
  let m = Math.floor(mFull);
  let s = Math.round((mFull - m) * 60);
  if (s === 60) { s = 0; m += 1; }
  if (m === 60) { m = 0; d += 1; }
  return seconds ? `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″` : `${d}°${String(m).padStart(2, '0')}′`;
}

// Short label used in the chart grid: "12°34′"
export function dmsShort(lon) {
  return dms(lon, false);
}

export function describeLongitude(lon) {
  const s = signIndex(lon);
  const n = nakshatraIndex(lon);
  return {
    lon: norm360(lon),
    sign: s,
    signName: RASHI[s],
    degInSign: degInSign(lon),
    dms: dms(lon),
    nak: n,
    nakName: NAKSHATRA[n],
    pada: nakshatraPada(lon),
    navamsa: navamsaSign(lon),
    navamsaName: RASHI[navamsaSign(lon)],
  };
}

/* ---------------- Panchang (tithi + yoga) ---------------- */

export function tithiOf(sunLon, moonLon) {
  const elong = norm360(moonLon - sunLon);
  const idx = Math.floor(elong / 12); // 0..29
  const paksha = idx < 15 ? 'शुक्ल' : 'कृष्ण';
  const inPaksha = idx % 15; // 0..14
  let name;
  if (inPaksha === 14) name = paksha === 'शुक्ल' ? 'पूर्णिमा' : 'अमावस्या';
  else name = TITHI_NAMES[inPaksha];
  return { index: idx + 1, paksha, name, elong, label: `${paksha} ${name}` };
}

export function yogaOf(sunLon, moonLon) {
  const idx = Math.floor(norm360(sunLon + moonLon) / (360 / 27)) % 27;
  return { index: idx + 1, name: YOGA_NAMES[idx] };
}

/* ---------------- Julian day <-> calendar ---------------- */

export function julianDay(y, m, d, dayFraction = 0) {
  // Fliegel & Van Flandern, Gregorian calendar.
  let yy = y, mm = m;
  if (mm <= 2) { yy -= 1; mm += 12; }
  const A = Math.floor(yy / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd0 = Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5;
  return jd0 + dayFraction;
}

export function jdToDate(jd) {
  const z = Math.floor(jd + 0.5);
  const f = jd + 0.5 - z;
  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e) + f;
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  const dayInt = Math.floor(day);
  const frac = day - dayInt;
  let hours = frac * 24;
  const hh = Math.floor(hours);
  const mi = Math.round((hours - hh) * 60);
  return { year, month, day: dayInt, hour: hh, minute: mi, weekday: Math.floor((jd + 1.5) % 7) };
}

export function formatJdDate(jd) {
  const d = jdToDate(jd);
  return `${String(d.day).padStart(2, '0')}-${String(d.month).padStart(2, '0')}-${d.year}`;
}

/* ---------------- Vimshottari dasha ---------------- */

export function vimshottari(moonLon, birthJd, nowJd) {
  const span = 360 / 27;
  const nak = nakshatraIndex(moonLon);
  const frac = (norm360(moonLon) - nak * span) / span;
  const lordIdx = nak % 9;
  const firstLord = VIM_ORDER[lordIdx];
  const mahaStart = birthJd - frac * VIM_YEARS[firstLord] * DASHA_YEAR_DAYS;

  const mahas = [];
  let cursor = mahaStart;
  let i = lordIdx;
  for (let n = 0; n < 9; n += 1) {
    const lord = VIM_ORDER[i % 9];
    const years = VIM_YEARS[lord];
    const end = cursor + years * DASHA_YEAR_DAYS;
    const antars = [];
    let aCursor = cursor;
    let j = i;
    for (let k = 0; k < 9; k += 1) {
      const aLord = VIM_ORDER[j % 9];
      const aYears = (years * VIM_YEARS[aLord]) / 120;
      const aEnd = aCursor + aYears * DASHA_YEAR_DAYS;
      antars.push({
        lord: aLord,
        name: GRAHA_NAME[aLord],
        startJd: aCursor,
        endJd: aEnd,
        start: formatJdDate(aCursor),
        end: formatJdDate(aEnd),
      });
      aCursor = aEnd;
      j += 1;
    }
    mahas.push({
      lord,
      name: GRAHA_NAME[lord],
      years,
      startJd: cursor,
      endJd: end,
      start: formatJdDate(cursor),
      end: formatJdDate(end),
      antars,
    });
    cursor = end;
    i += 1;
  }

  const balanceYears = (1 - frac) * VIM_YEARS[firstLord];
  const out = {
    nak,
    nakName: NAKSHATRA[nak],
    lord: firstLord,
    lordName: GRAHA_NAME[firstLord],
    balanceYears,
    balanceLabel: yearsToLabel(balanceYears),
    mahas,
    current: null,
  };

  if (typeof nowJd === 'number') {
    for (const maha of mahas) {
      if (nowJd >= maha.startJd && nowJd < maha.endJd) {
        const antar = maha.antars.find((a) => nowJd >= a.startJd && nowJd < a.endJd) || maha.antars[0];
        out.current = {
          maha: maha.lord, mahaName: maha.name, mahaEnd: maha.end,
          antar: antar.lord, antarName: antar.name, antarEnd: antar.end,
        };
        break;
      }
    }
  }
  return out;
}

export function yearsToLabel(y) {
  const years = Math.floor(y);
  const months = Math.round((y - years) * 12);
  if (months === 12) return `${years + 1} वर्ष`;
  if (years === 0) return `${months} महीने`;
  if (months === 0) return `${years} वर्ष`;
  return `${years} वर्ष ${months} माह`;
}

/* ---------------- timezone helper ---------------- */

// UTC offset (minutes) of an IANA zone at a given UTC instant.
export function zoneOffsetMinutes(zone, utcDate) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts = dtf.formatToParts(utcDate);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  let hour = get('hour');
  if (hour === 24) hour = 0;
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'));
  return Math.round((asUtc - utcDate.getTime()) / 60000);
}

// Convert a wall-clock local time in a zone to the UTC offset that applied.
export function offsetForLocal(zone, year, month, day, hour, minute) {
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  let off = zoneOffsetMinutes(zone, new Date(guess));
  let utc = guess - off * 60000;
  const off2 = zoneOffsetMinutes(zone, new Date(utc));
  if (off2 !== off) {
    off = off2;
    utc = guess - off * 60000;
  }
  return { offsetMinutes: off, utcMs: utc };
}

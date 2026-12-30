// engine.js - kundli calculation on top of the Swiss Ephemeris (WebAssembly).
// Sidereal zodiac, Lahiri ayanamsa, mean node for Rahu/Ketu, whole-sign houses.
// Nothing leaves the browser: the calculation happens on the visitor's device.

import SwissEph from '../vendor/swisseph/src/swisseph.js';
import * as C from './core.js';

let swe = null;
let initPromise = null;

export function initEngine() {
  if (!initPromise) {
    initPromise = (async () => {
      const s = new SwissEph();
      await s.initSwissEph();
      s.set_sid_mode(s.SE_SIDM_LAHIRI, 0, 0);
      swe = s;
      return s;
    })();
  }
  return initPromise;
}

export function engineReady() {
  return !!swe;
}

export const ENGINE_INFO = {
  engine: 'Swiss Ephemeris',
  ayanamsa: 'लाहिरी (Chitrapaksha)',
  nodes: 'माध्य राहु/केतु (mean node)',
  houses: 'पूर्ण राशि भाव (whole sign)',
  dashaYear: 365.2425,
};

const PLANET_BODIES = [
  ['sun', 'SE_SUN'],
  ['moon', 'SE_MOON'],
  ['mars', 'SE_MARS'],
  ['mercury', 'SE_MERCURY'],
  ['jupiter', 'SE_JUPITER'],
  ['venus', 'SE_VENUS'],
  ['saturn', 'SE_SATURN'],
];

function bodyLongitude(jd, bodyId, flags) {
  const r = swe.calc_ut(jd, bodyId, flags);
  return { lon: r[0], speed: r[3] };
}

/**
 * @param {object} input
 * @param {number} input.year  local calendar year
 * @param {number} input.month 1-12
 * @param {number} input.day   1-31
 * @param {number} input.hour  0-23
 * @param {number} input.minute 0-59
 * @param {string} input.zone  IANA zone, e.g. Asia/Kolkata
 * @param {number} input.lat
 * @param {number} input.lon
 * @param {string} input.placeLabel
 * @param {string} [input.placeSub]
 * @param {boolean} [input.manualOffset] use input.offsetMinutes instead of the zone
 * @param {number} [input.offsetMinutes]
 */
export function computeKundli(input) {
  if (!swe) throw new Error('engine not initialised');
  const { year, month, day, hour, minute } = input;
  if (year < 1801 || year > 2398) {
    throw new Error('YEAR_RANGE');
  }

  let offsetMinutes = input.offsetMinutes;
  let offsetNowMinutes = null;
  if (!input.manualOffset) {
    offsetMinutes = C.offsetForLocal(input.zone, year, month, day, hour, minute).offsetMinutes;
    const now = new Date();
    offsetNowMinutes = C.offsetForLocal(
      input.zone, now.getFullYear(), now.getMonth() + 1, now.getDate(), 12, 0,
    ).offsetMinutes;
  }

  const dayFraction = (hour + minute / 60 - offsetMinutes / 60) / 24;
  const jd = C.julianDay(year, month, day, 0) + dayFraction;

  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
  const ayanamsa = swe.get_ayanamsa_ut(jd);

  const grahas = [];
  for (const [key, constName] of PLANET_BODIES) {
    const body = swe[constName];
    const { lon, speed } = bodyLongitude(jd, body, flags);
    grahas.push(makeGraha(key, lon, speed, false));
  }

  const nodeRes = swe.calc_ut(jd, swe.SE_MEAN_NODE, flags);
  const rahuLon = nodeRes[0];
  grahas.push(makeGraha('rahu', rahuLon, nodeRes[3], true));
  grahas.push(makeGraha('ketu', rahuLon + 180, nodeRes[3], true));

  const housesRes = swe.houses_ex(jd, flags, input.lat, input.lon, 'W');
  const ascLon = housesRes.ascmc[0];
  const asc = C.describeLongitude(ascLon);
  const ascSign = asc.sign;

  for (const g of grahas) {
    g.house = ((g.sign - ascSign + 12) % 12) + 1;
  }

  const houses = [];
  for (let i = 1; i <= 12; i += 1) {
    const sign = (ascSign + i - 1) % 12;
    houses.push({
      num: i,
      sign,
      signName: C.RASHI[sign],
      planets: grahas.filter((g) => g.house === i).map((g) => g.abbr),
    });
  }

  const sun = grahas.find((g) => g.key === 'sun');
  const moon = grahas.find((g) => g.key === 'moon');
  const tithi = C.tithiOf(sun.lon, moon.lon);
  const yoga = C.yogaOf(sun.lon, moon.lon);

  const nowJd = currentJulianDay();
  const dasha = C.vimshottari(moon.lon, jd, nowJd);

  const dateObj = C.jdToDate(jd + offsetMinutes / 60 / 24);

  return {
    input: {
      year, month, day, hour, minute,
      dateISO: `${String(day).padStart(2, '0')}-${String(month).padStart(2, '0')}-${year}`,
      timeStr: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      placeLabel: input.placeLabel || '',
      placeSub: input.placeSub || '',
      lat: input.lat,
      lon: input.lon,
      zone: input.manualOffset ? null : input.zone,
      offsetMinutes,
      offsetNowMinutes,
      offsetLabel: offsetLabel(offsetMinutes),
      offsetNowLabel: offsetNowMinutes === null ? null : offsetLabel(offsetNowMinutes),
    },
    jd,
    ayanamsa,
    ayanamsaLabel: dmsPlain(ayanamsa),
    asc,
    grahas,
    houses,
    tithi,
    yoga,
    dasha,
    weekday: C.WEEKDAY[dateObj.weekday],
    meta: ENGINE_INFO,
  };
}

function offsetLabel(min) {
  const sign = min < 0 ? '-' : '+';
  const abs = Math.abs(min);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function dmsPlain(lon) {
  const d = Math.floor(lon);
  const mFull = (lon - d) * 60;
  const m = Math.floor(mFull);
  const s = Math.round((mFull - m) * 60);
  return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″`;
}

function makeGraha(key, lon, speed, alwaysRetro) {
  const d = C.describeLongitude(lon);
  return {
    key,
    name: C.GRAHA_NAME[key],
    abbr: C.GRAHA_ABBR[key],
    en: C.GRAHA_EN[key],
    lon: d.lon,
    dms: d.dms,
    sign: d.sign,
    signName: d.signName,
    degInSign: d.degInSign,
    nak: d.nak,
    nakName: d.nakName,
    pada: d.pada,
    navamsa: d.navamsa,
    navamsaName: d.navamsaName,
    speed,
    retro: alwaysRetro || speed < 0,
  };
}

/**
 * Transit (gochar) of the slow grahas for the next `months` months, counted as
 * houses from the natal Moon sign — the way panchangs read gochar.
 */
export function computeGochar(natalMoonSign, months = 12, startJd = null) {
  if (!swe) throw new Error('engine not initialised');
  const flags = swe.SEFLG_SWIEPH | swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
  const bodies = [['jupiter', 'SE_JUPITER'], ['saturn', 'SE_SATURN'], ['rahu', 'SE_MEAN_NODE'], ['mars', 'SE_MARS']];
  const from = startJd == null ? currentJulianDay() : startJd;
  const days = Math.round(months * 30.44);
  const out = [];
  for (const [key, constName] of bodies) {
    const body = swe[constName];
    const segments = [];
    let lastSign = null;
    for (let d = 0; d <= days; d += 1) {
      const jd = from + d;
      const lon = swe.calc_ut(jd, body, flags)[0];
      const sign = C.signIndex(lon);
      if (sign !== lastSign) {
        const house = ((sign - natalMoonSign + 12) % 12) + 1;
        segments.push({
          from: C.formatJdDate(jd),
          sign,
          signName: C.RASHI[sign],
          house,
        });
        lastSign = sign;
      }
    }
    out.push({ key, name: C.GRAHA_NAME[key], segments });
  }
  return out;
}

export function currentJulianDay() {
  const now = new Date();
  return C.julianDay(
    now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
    (now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600) / 24,
  );
}

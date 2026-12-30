// render.js - turns a kundli data object into accessible HTML.
// Shared by the live calculator (kundli.html) and the static sample report.

import * as C from './core.js';

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

const chartOrder = [11, 0, 1, 2, 10, -1, -1, 3, 9, -1, -1, 4, 8, 7, 6, 5];

function grahaListFor(house, grahas) {
  return grahas.filter((g) => g.house === house);
}

function tzNote(k) {
  const now = k.input.offsetNowMinutes;
  if (now == null || now === k.input.offsetMinutes) return '';
  return `<p class="small tz-note"><strong>समय क्षेत्र की बात:</strong> उस तारीख पर यहाँ का मानक समय
    ${esc(k.input.offsetLabel)} था, जो आज के ${esc(k.input.offsetNowLabel)} से अलग है
    (पुराने सालों में या डेस्टिनी वाले देशों में ऐसा होता है)। गणना ${esc(k.input.offsetLabel)} से हुई है।
    अगर आपके पास किसी और समय क्षेत्र पर बनी कुंडली है, तो "अन्य जगह" चुनकर समय क्षेत्र मिनटों में खुद डालें।</p>`;
}

export function renderKundli(k, opts = {}) {
  const g = Object.fromEntries(k.grahas.map((x) => [x.key, x]));
  const moon = g.moon;
  const lagnaLord = C.RASHI_LORD[k.asc.sign];
  const parts = [];

  parts.push(`
  <section class="card result-summary" aria-labelledby="res-title">
    <h2 id="res-title">आपकी जन्म कुंडली</h2>
    <p class="meta-line">
      ${esc(k.input.dateISO)} · ${esc(k.input.timeStr)} · ${esc(k.input.placeLabel)}${k.input.placeSub ? ' (' + esc(k.input.placeSub) + ')' : ''}
      <br><span class="small">स्थान: ${k.input.lat.toFixed(4)}° उ., ${k.input.lon.toFixed(4)}° पू. · समय क्षेत्र ${esc(k.input.offsetLabel)} · ${esc(k.weekday)}</span>
    </p>
    <dl class="facts">
      <div><dt>जन्म राशि (चंद्र राशि)</dt><dd>${esc(moon.signName)}</dd></div>
      <div><dt>जन्म नक्षत्र</dt><dd>${esc(moon.nakName)} · चरण ${moon.pada}</dd></div>
      <div><dt>लग्न</dt><dd>${esc(k.asc.signName)} ${esc(k.asc.dms)}</dd></div>
      <div><dt>लग्नेश (लग्न का स्वामी)</dt><dd>${esc(lagnaLord)}</dd></div>
      <div><dt>नवांश लग्न</dt><dd>${esc(k.asc.navamsaName)}</dd></div>
      <div><dt>वर्तमान दशा</dt><dd>${k.dasha.current ? esc(k.dasha.current.mahaName) + ' महादशा · ' + esc(k.dasha.current.antarName) + ' अंतर्दशा' : '—'}</dd></div>
    </dl>
    <p class="small">
      जन्म के समय: ${esc(k.tithi.label)} तिथि · ${esc(k.yoga.name)} योग ·
      अयनांश (लाहिरी) ${esc(k.ayanamsaLabel)}
    </p>
    ${tzNote(k)}
  </section>`);

  // Graha positions
  const rows = k.grahas.map((x) => `
      <tr>
        <th scope="row">${esc(x.name)}</th>
        <td>${esc(x.signName)}</td>
        <td>${esc(x.dms)}</td>
        <td>${esc(x.nakName)} (${x.pada})</td>
        <td>${x.house}</td>
        <td>${x.retro ? 'वक्री' : 'मार्गी'}</td>
      </tr>`).join('');

  parts.push(`
  <section class="card" aria-labelledby="graha-title">
    <h2 id="graha-title">ग्रहों की स्थिति</h2>
    <p class="small">लाहिरी अयनांश पर आधारित निरयन (सायन नहीं) देशांतर। अंश राशि के भीतर के हैं।</p>
    <div class="table-wrap">
    <table>
      <caption class="sr-only">ग्रह, उनकी राशि, अंश, नक्षत्र, भाव और गति</caption>
      <thead>
        <tr>
          <th scope="col">ग्रह</th><th scope="col">राशि</th><th scope="col">अंश</th>
          <th scope="col">नक्षत्र (चरण)</th><th scope="col">भाव</th>
          <th scope="col">गति</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    </div>
    <p class="small">लग्न: ${esc(k.asc.signName)} ${esc(k.asc.dms)} · नक्षत्र ${esc(k.asc.nakName)} (चरण ${k.asc.pada})</p>
  </section>`);

  // Bhava chart
  const cells = chartOrder.map((sign) => {
    if (sign === -1) return null;
    const house = ((sign - k.asc.sign + 12) % 12) + 1;
    const planets = grahaListFor(house, k.grahas);
    return `
      <td class="chart-cell${sign === k.asc.sign ? ' is-lagna' : ''}">
        <span class="chart-rashi">${esc(C.RASHI[sign])}${sign === k.asc.sign ? ' <span class="lagna-tag">लग्न</span>' : ''}</span>
        <span class="chart-house">भाव ${house}</span>
        <span class="chart-planets">${planets.length ? planets.map((p) => esc(p.abbr)).join(' ') : '—'}</span>
      </td>`;
  });

  parts.push(`
  <section class="card" aria-labelledby="chart-title">
    <h2 id="chart-title">भाव कुंडली (दक्षिण भारतीय क्रम)</h2>
    <p class="small">भाव पूर्ण राशि पद्धति से हैं: लग्न वाली पूरी राशि पहला भाव है।</p>
    <div class="table-wrap">
    <table class="chart-table">
      <caption class="sr-only">बारह भावों में राशियाँ और ग्रह</caption>
      <tbody>
        <tr>${cells[0]}${cells[1]}${cells[2]}${cells[3]}</tr>
        <tr>${cells[4]}<td class="chart-center" colspan="2" rowspan="2">राशि चक्र</td>${cells[7]}</tr>
        <tr>${cells[8]}${cells[11]}</tr>
        <tr>${cells[12]}${cells[13]}${cells[14]}${cells[15]}</tr>
      </tbody>
    </table>
    </div>
    <p class="small">संकेत: सू = सूर्य, चं = चंद्र, मं = मंगल, बु = बुध, गु = गुरु, शु = शुक्र, श = शनि, रा = राहु, के = केतु।</p>
  </section>`);

  // Navamsa
  const navRows = k.grahas.map((x) => `
      <tr><th scope="row">${esc(x.name)}</th><td>${esc(x.signName)}</td><td>${esc(x.navamsaName)}</td></tr>`).join('');
  parts.push(`
  <section class="card" aria-labelledby="nav-title">
    <h2 id="nav-title">नवांश (D9)</h2>
    <p class="small">हर राशि के नौ बराबर भाग (3°20′)। नवांश लग्न: <strong>${esc(k.asc.navamsaName)}</strong>।</p>
    <div class="table-wrap">
    <table>
      <caption class="sr-only">ग्रहों की राशि और नवांश राशि</caption>
      <thead><tr><th scope="col">ग्रह</th><th scope="col">राशि (D1)</th><th scope="col">नवांश राशि (D9)</th></tr></thead>
      <tbody>${navRows}</tbody>
    </table>
    </div>
  </section>`);

  // Vimshottari
  const mahaRows = k.dasha.mahas.map((m) => {
    const isCurrent = k.dasha.current && k.dasha.current.maha === m.lord;
    return `
      <tr${isCurrent ? ' class="is-current"' : ''}>
        <th scope="row">${esc(m.name)}${isCurrent ? ' <span class="tag">अभी चल रही</span>' : ''}</th>
        <td class="nowrap">${m.years} वर्ष</td>
        <td class="nowrap">${esc(m.start)}</td>
        <td class="nowrap">${esc(m.end)}</td>
      </tr>`;
  }).join('');

  let antarBlock = '';
  if (k.dasha.current) {
    const maha = k.dasha.mahas.find((m) => m.lord === k.dasha.current.maha);
    const antarRows = maha.antars.map((a) => {
      const cur = a.lord === k.dasha.current.antar;
      return `<tr${cur ? ' class="is-current"' : ''}><th scope="row">${esc(a.name)}${cur ? ' <span class="tag">अभी</span>' : ''}</th><td class="nowrap">${esc(a.start)}</td><td class="nowrap">${esc(a.end)}</td></tr>`;
    }).join('');
    antarBlock = `
    <h3>${esc(maha.name)} महादशा की अंतर्दशाएँ</h3>
    <div class="table-wrap">
    <table>
      <caption class="sr-only">वर्तमान महादशा के भीतर अंतर्दशाएँ</caption>
      <thead><tr><th scope="col">अंतर्दशा</th><th scope="col">से</th><th scope="col">तक</th></tr></thead>
      <tbody>${antarRows}</tbody>
    </table>
    </div>`;
  }

  parts.push(`
  <section class="card" aria-labelledby="dasha-title">
    <h2 id="dasha-title">विंशोत्तरी दशा</h2>
    <p>
      जन्म नक्षत्र <strong>${esc(k.dasha.nakName)}</strong> का स्वामी <strong>${esc(k.dasha.lordName)}</strong> है,
      इसलिए जन्म के समय ${esc(k.dasha.lordName)} महादशा चल रही थी और उसमें
      <strong>${esc(k.dasha.balanceLabel)}</strong> बाकी थे।
    </p>
    <p class="small">दशा वर्ष 365.2425 दिन का माना गया है, जैसा अधिकतर वैदिक सॉफ़्टवेयर करते हैं।</p>
    <div class="table-wrap">
    <table>
      <caption class="sr-only">महादशाएँ</caption>
      <thead><tr><th scope="col">महादशा</th><th scope="col">अवधि</th><th scope="col">से</th><th scope="col">तक</th></tr></thead>
      <tbody>${mahaRows}</tbody>
    </table>
    </div>
    ${antarBlock}
  </section>`);

  parts.push(`
  <section class="card method" aria-labelledby="method-title">
    <h2 id="method-title">गणना कैसे हुई</h2>
    <ul class="plain-list">
      <li>इंजन: ${esc(k.meta.engine)} (WebAssembly), ${esc(k.meta.ayanamsa)} अयनांश</li>
      <li>राहु–केतु: ${esc(k.meta.nodes)}</li>
      <li>भाव: ${esc(k.meta.houses)}</li>
      <li>जन्म समय को ${esc(k.input.offsetLabel)} से UTC में बदलकर ग्रह निकाले गए</li>
      <li>पूरा गणित आपके ब्राउज़र में हुआ। जन्म विवरण कहीं भेजे नहीं गए।</li>
    </ul>
  </section>`);

  return parts.join('\n');
}

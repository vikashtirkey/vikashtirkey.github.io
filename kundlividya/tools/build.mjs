// build.mjs - writes the whole static site into /downloads/kundlividya.
// Run:  node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initEngine, computeKundli } from '../assets/engine.js';
import { renderKundli } from '../assets/render.js';
import { RASHI_INFO } from '../assets/rashi-data.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WA = '918797030805'; // Vikash ka WhatsApp - badalna ho to sirf yahan badlein
const WA_DISPLAY = '+91 87970 30805';
const BASE_URL = 'https://vikashtirkey.github.io/kundlividya';
const PROMISE = 'कुंडली असली गणित से बनती है, अंदाज़े से नहीं।';
// Guarantee - site par ek hi bhasha (Vikash ka wording)
const GUARANTEE = 'हम 100% शुद्ध कुंडली देते हैं — नकली नहीं, कॉपी-पेस्ट नहीं। हर कुंडली आपके अपने जन्म विवरण से, शास्त्र के नियमों के अनुसार, असली गणित से बनती है। कहीं गड़बड़ी मिले तो मुफ़्त में सुधार करेंगे, और गलती हमारी हो तो पूरा पैसा वापस।';
const GUARANTEE_SHORT = 'हमारी गारंटी — 100% शुद्ध कुंडली, नकली नहीं। गड़बड़ी मिले तो मुफ़्त सुधार और पूरा पैसा वापस।';
const UPI_ID = 'tirkeyvikas687@okaxis';
const UPI_NAME = 'Vikash Tirkey';
const PRICE = 199;            // kundli report ka daam (gateway wali price se match)
const CONSULT_PRICE = 51;     // jyotish paramarsh ka daam
const UPI_AMOUNT = PRICE;
const UPI_URI = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${UPI_AMOUNT}&cu=INR`;
// Tap-to-pay links - bilkul yahi URL, koi extra text nahi
const UPI_TAP_REPORT = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${PRICE}&cu=INR&tn=Kundli%20Report`;
const UPI_TAP_CONSULT = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${CONSULT_PRICE}&cu=INR&tn=Teen%20Sawaal`;
const TAP_NOTE = `फ़ोन पर यह बटन सीधे UPI ऐप खोलता है। कंप्यूटर पर UPI ID कॉपी करें: <code>${UPI_ID}</code>`;
const RADIO_URL = 'https://vikashtirkey.github.io/radio/';
const APP_URL = 'https://vikashtirkey.github.io/app/';
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdReZ8KDofd4vC5CfwNSLC8CIMtDCDOgDxetKO6fMYt96TMyA/viewform';
const FORM_EMBED = `${FORM_URL}?embedded=true`;
const SLUGS = ['mesh', 'vrishabh', 'mithun', 'kark', 'simha', 'kanya', 'tula', 'vrishchik', 'dhanu', 'makar', 'kumbh', 'meen'];

const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
const WA_ARIA = 'WhatsApp पर बात करें - 87970 30805';
const CONTACT_MSG = 'नमस्ते, मुझे Kundli Vidya के बारे में पूछना है।';
// Jo jagah par number dikhta hai, wahan number hi WhatsApp ka link hota hai (call nahi).
// report.html par order wala message, trust.html (sampark) par general message.
const waNumberLink = (msg = ORDER_MSG) => `<a href="${waLink(msg)}" aria-label="${WA_ARIA}" rel="noopener">${WA_DISPLAY}</a>`;
const ORDER_MSG = 'नमस्ते, मुझे Kundli Vidya की ₹199 वाली विस्तृत रिपोर्ट चाहिए।';
const CONSULT_MSG = 'नमस्ते, मुझे Kundli Vidya के ज्योतिष परामर्श (₹51) के बारे में पूछना है।';
// Do service alag hain - ye teen lines site par ek hi jagah se aati hain
const REPORT_LINE = 'पूरी कुंडली रिपोर्ट PDF — 5-10 मिनट में ईमेल और WhatsApp पर';
// ₹199 report me teen cheezein (Vikash ne di)
const REPORT_WHAT = 'दो PDF: (1) आपकी पूरी कुंडली रिपोर्ट (ग्रह, भाव, दशा), (2) पूरे साल का राशिफल और उपाय (12 महीने)';
const REPORT_FULL = 'पूरी कुंडली रिपोर्ट (₹199) में दो PDF मिलती हैं: (1) आपकी पूरी कुंडली रिपोर्ट (ग्रह, भाव, दशा), (2) पूरे साल का राशिफल और उपाय (12 महीने)। दोनों एक साथ, 5-10 मिनट में ईमेल और WhatsApp पर।';
const CONSULT_LINE = 'तीन सवालों के जवाब — WhatsApp चैट में लिखकर, कुंडली देखकर, समय के साथ। पूरी रिपोर्ट नहीं।';
const BOTH_LINE = 'दोनों अलग हैं — तीन सवालों के जवाब ₹51, पूरी रिपोर्ट ₹199। सवाल वाला ग्राहक बाद में रिपोर्ट भी ले सकता है, वह ₹199 अलग।';
// Business details - Terms aur Refund page par
const BIZ_NAME = 'Vikash Tirkey';
const BIZ_EMAIL = 'tirkeyvikas687@gmail.com';
const BIZ_ADDRESS = '357 Diuya Jyoti Niwas, Mangolpur Khurd, Mangolpuri N Block, North West Delhi 110083';

// Delivery aur refund ke niyam - Terms aur Refund dono page par EK HI bhasha (Vikash ne di).
const DELIVERY_PARA = 'ऑर्डर के बाद आपकी कुंडली रिपोर्ट 5-10 मिनट में बनकर आपके ईमेल और WhatsApp पर भेज दी जाती है। अगर किसी कारण देर हो, तो वह 7 दिन के अंदर हर हाल में पहुंचेगी।';
const REFUND_RULES = `<ol class="plain-list">
    <li>रिपोर्ट 7 दिन के अंदर deliver होगी और ग्राहक को पूरी संतुष्टि दी जाएगी।</li>
    <li>रिफंड सिर्फ़ तब मिलेगा जब रिफंड की request (या शिकायत) 7 दिन के अंदर आए — पूरा रिफंड।</li>
    <li>7 दिन के बाद रिफंड नहीं — request कितनी भी हो, कोई रिफंड नहीं।</li>
    <li>रिपोर्ट deliver होने के बाद रिफंड नहीं — पहला ऑर्डर हो या दूसरा।</li>
    <li>गलत जन्म विवरण पर रिफंड नहीं, पर <strong>एक बार</strong> सुधार के रिपोर्ट दोबारा बनेगी।</li>
  </ol>`;

function upiBlock(prefix = '') {
  return `
<div class="upi-box">
  <div class="upi-main">
    <p class="upi-label">₹${UPI_AMOUNT} इस UPI पर भेजें</p>
    <p class="upi-id"><code id="upi-id">${UPI_ID}</code></p>
    <p><button class="btn secondary" type="button" data-copy="${UPI_ID}" data-out="upi-copied">UPI ID कॉपी करें</button></p>
    <p class="small" id="upi-copied" role="status" aria-live="polite"></p>
    <p class="small">Google Pay, PhonePe, Paytm या किसी भी UPI ऐप में यह ID डालकर ₹${UPI_AMOUNT} भेजें। QR में रकम पहले से भरी है।</p>
  </div>
  <div class="upi-qr">
    <img src="${prefix}assets/upi-qr.svg" width="200" height="200" alt="UPI QR कोड — ₹${UPI_AMOUNT} का भुगतान ${UPI_ID} पर">
    <p class="small">या QR स्कैन करें</p>
    <p class="upi-tap"><a class="btn" href="${UPI_TAP_REPORT}">UPI से ₹${PRICE} भरें</a></p>
    <p class="small">${TAP_NOTE}</p>
  </div>
</div>
<p class="upi-steps"><strong>भुगतान के बाद स्क्रीनशॉट WhatsApp पर भेजें — रिपोर्ट 5-10 मिनट में मिल जाती है; देर हो तो भी 7 दिन के अंदर हर हाल में।</strong></p>
`;
}

const NAV = [
  ['index.html', 'होम'],
  ['kundli.html', 'कुंडली'],
  ['rashifal.html', 'राशिफल'],
  ['report.html', '₹199 रिपोर्ट'],
  ['form.html', 'फ़ॉर्म'],
  ['trust.html', 'भरोसा'],
];

function nav(active, prefix = '') {
  return `<nav class="site-nav" aria-label="मुख्य मेन्यू">
      <ul>
        ${NAV.map(([href, label]) => `<li><a href="${prefix}${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a></li>`).join('\n        ')}
      </ul>
    </nav>`;
}

function layout({ file, title, desc, body, scripts = '', prefix = '', bodyAttrs = '', active = '' }) {
  const canonical = `${BASE_URL}/${file}`;
  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="hi_IN">
<meta name="theme-color" content="#8c2f0d">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}assets/style.css">
</head>
<body${bodyAttrs}>
<a class="skip-link" href="#main">सीधे मुख्य सामग्री पर जाएँ</a>
<header class="site-header">
  <div class="inner">
    <a class="brand" href="${prefix}index.html">कुंडली <span>विद्या</span></a>
    ${nav(active, prefix)}
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="site-footer">
  <div class="inner">
    <ul>
      <li><a href="${prefix}kundli.html">कुंडली बनाएँ</a></li>
      <li><a href="${prefix}rashifal.html">आज का राशिफल</a></li>
      <li><a href="${prefix}report.html">₹199 रिपोर्ट</a></li>
      <li><a href="${prefix}sample.html">नमूना रिपोर्ट</a></li>
      <li><a href="${prefix}trust.html">क्या मुफ़्त, क्या पैसे का</a></li>
      <li><a href="${prefix}refund.html">रिफंड नीति</a></li>
      <li><a href="${prefix}terms.html">नियम और शर्तें</a></li>
      <li><a href="${prefix}trust.html#contact">संपर्क</a></li>
    </ul>
    <p class="small">गणना: Swiss Ephemeris, लाहिरी अयनांश, पूर्ण राशि भाव।</p>
    <p class="small"><strong>${GUARANTEE_SHORT}</strong></p>
    <p class="promise">${PROMISE}</p>
    <p class="site-id"><strong>विकाश तिर्केय</strong> — कुंडली विद्या · WhatsApp: ${waNumberLink(CONTACT_MSG)}</p>
    <p class="small">© 2026 कुंडली विद्या</p>
  </div>
</footer>
${scripts}
<script type="module" src="${prefix}assets/analytics.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Pages                                                              */
/* ------------------------------------------------------------------ */

const homeBody = `
<section class="hero">
  <h1>अपनी जन्म कुंडली — असली ग्रह-गणित से</h1>
  <p class="lead">जन्म तिथि, समय और जगह डालिए। राशि, नक्षत्र, चरण, लग्न, नवांश और विंशोत्तरी दशा तुरंत मिलेगी। बिना लॉगिन, बिना पैसे।</p>
  <p><a class="btn" href="kundli.html">मुफ़्त कुंडली बनाएँ</a></p>
  <p class="guarantee-badge"><strong>हमारी गारंटी</strong><br>${GUARANTEE}</p>
  <ul class="trust-strip">
    <li>बिना लॉगिन</li>
    <li>Swiss Ephemeris गणना</li>
    <li>जन्म विवरण सर्वर पर नहीं जाता</li>
    <li>पूरा हिंदी में</li>
  </ul>
</section>

<section class="card" aria-labelledby="free-title">
  <h2 id="free-title">मुफ़्त में क्या मिलता है</h2>
  <ul class="checklist">
    <li>जन्म राशि (चंद्र राशि) और जन्म नक्षत्र, चरण के साथ</li>
    <li>लग्न राशि और लग्न का अंश</li>
    <li>नौ ग्रहों की राशि, अंश, नक्षत्र, भाव और वक्री/मार्गी स्थिति</li>
    <li>भाव कुंडली और नवांश (D9) कुंडली</li>
    <li>विंशोत्तरी महादशा और अंतर्दशा, तारीखों के साथ</li>
    <li>जन्म के समय की तिथि और योग</li>
  </ul>
  <p class="small">यह सब वेबसाइट पर ही दिखता है, तुरंत। कोई ईमेल, फ़ोन नंबर या साइन-अप नहीं माँगा जाता।</p>
</section>

<section class="card" aria-labelledby="why-title">
  <h2 id="why-title">गणना कैसे होती है</h2>
  <p>ग्रहों की स्थिति दिखा कर नहीं बनाई जाती — Swiss Ephemeris (खगोल-गणित की मानक लाइब्रेरी) से निकाली जाती है, वही जो पेशेवर ज्योतिष सॉफ़्टवेयर इस्तेमाल करते हैं।</p>
  <ul class="plain-list">
    <li><strong>अयनांश:</strong> लाहिरी (चित्रापक्ष), भारतीय पंचांगों में सबसे आम</li>
    <li><strong>राहु-केतु:</strong> माध्य (mean) स्थिति, जैसे पारंपरिक पंचांग लेते हैं</li>
    <li><strong>भाव:</strong> पूर्ण राशि (whole sign) पद्धति</li>
    <li><strong>दशा वर्ष:</strong> 365.2425 दिन</li>
  </ul>
  <p><a href="trust.html#method">पूरा तरीका और जाँच की जानकारी पढ़ें</a></p>
</section>

<section class="card" aria-labelledby="check-title">
  <h2 id="check-title">हमने गणना जाँची है</h2>
  <p>15 अगस्त 1947, मध्यरात्रि, दिल्ली — यह कुंडली कई जगह प्रकाशित है। हमारे नतीजे उनसे मिलते हैं:</p>
  <div class="table-wrap">
  <table>
    <caption class="sr-only">प्रकाशित कुंडली से तुलना</caption>
    <thead><tr><th scope="col">तत्व</th><th scope="col">प्रकाशित</th><th scope="col">कुंडली विद्या</th></tr></thead>
    <tbody>
      <tr><th scope="row">लग्न</th><td>वृषभ 7°44′</td><td>वृषभ 7°43′56″</td></tr>
      <tr><th scope="row">चंद्र</th><td>कर्क 3°59′, पुष्य (चरण 1)</td><td>कर्क 3°59′01″, पुष्य (चरण 1)</td></tr>
      <tr><th scope="row">सूर्य</th><td>कर्क 27°59′</td><td>कर्क 27°59′20″</td></tr>
      <tr><th scope="row">मंगल</th><td>मिथुन 7°27′</td><td>मिथुन 7°27′22″</td></tr>
      <tr><th scope="row">बुध</th><td>कर्क 13°40′</td><td>कर्क 13°40′27″</td></tr>
      <tr><th scope="row">गुरु</th><td>तुला 25°53′</td><td>तुला 25°52′40″</td></tr>
    </tbody>
  </table>
  </div>
  <p class="small">साथ ही 31 दिसंबर 2026, दिल्ली के पंचांग से भी मिलाया: अष्टमी 12:32 PM तक, हस्त नक्षत्र 4:13 PM तक, शोभन योग 12:26 PM तक — हमारी गणना इनसे एक-दो मिनट के भीतर बैठती है।</p>
</section>

<section class="card" aria-labelledby="paid-title">
  <h2 id="paid-title">₹199 की विस्तृत रिपोर्ट</h2>
  <p>वेबसाइट पर जो दिखता है वह कुंडली की <em>गणना</em> है। रिपोर्ट में <strong>दो PDF</strong> मिलती हैं: <strong>(1) आपकी पूरी कुंडली रिपोर्ट (ग्रह, भाव, दशा), (2) पूरे साल का राशिफल और उपाय (12 महीने)</strong>।</p>
  <p><a class="btn secondary" href="report.html">रिपोर्ट में क्या मिलता है</a> <a class="btn secondary" href="sample.html">नमूना देखें</a></p>
  <p class="small">भुगतान UPI से (₹${PRICE}) — QR और UPI ID रिपोर्ट पेज पर। कार्ड/नेटबैंकिंग बाद में।</p>
</section>

<section class="card" aria-labelledby="consult-title">
  <h2 id="consult-title">तीन सवालों के जवाब — ₹${CONSULT_PRICE}</h2>
  <p><strong>${CONSULT_LINE}</strong></p>
  <p>WhatsApp पर संदेश भेज दें — समय WhatsApp पर तय होता है।</p>
  <p><a class="btn secondary" href="${waLink(CONSULT_MSG)}" rel="noopener">सवाल पूछें (₹${CONSULT_PRICE})</a></p>
  <p class="upi-tap"><a class="btn secondary" href="${UPI_TAP_CONSULT}">UPI से ₹${CONSULT_PRICE} भरें</a></p>
  <p class="small">${TAP_NOTE}</p>
  <p class="small"><strong>${BOTH_LINE}</strong></p>
</section>

<section class="card" aria-labelledby="lead-title">
  <h2 id="lead-title">कोई सवाल है? अपना नंबर छोड़ जाइए</h2>
  <p>नाम और मोबाइल नंबर भर दें — विकाश खुद बात करेंगे। नंबर सिर्फ़ बात करने के लिए है, कहीं और नहीं जाएगा।</p>
  <p><a class="btn" href="form.html">फ़ॉर्म भरें</a></p>
</section>

<section class="card" aria-labelledby="rashifal-title">
  <h2 id="rashifal-title">आज का राशिफल</h2>
  <p>हर दिन चंद्रमा की असली स्थिति से, बारहों राशियों के लिए।</p>
  <p><a href="rashifal.html">आज का गोचर देखें</a></p>
</section>
`;

const kundliBody = `
<h1>मुफ़्त जन्म कुंडली</h1>
<p class="lead">जन्म तिथि, समय और जगह भरें। गणना आपके फ़ोन या कंप्यूटर पर ही होती है — जन्म विवरण कहीं नहीं भेजा जाता।</p>

<noscript>
  <div class="callout"><p><strong>ध्यान दें:</strong> कुंडली की गणना के लिए ब्राउज़र में JavaScript ज़रूरी है। कृपया इसे चालू करके पेज फिर खोलें।</p></div>
</noscript>

<form class="kundli-form" id="kundli-form" novalidate>
  <fieldset>
    <legend>जन्म विवरण</legend>

    <div class="grid-2">
      <div class="field">
        <label for="birth-date">जन्म तिथि</label>
        <span class="hint" id="date-hint">जैसे 15-08-1995</span>
        <input type="date" id="birth-date" name="birth-date" required min="1801-01-01" max="2398-12-31" aria-describedby="date-hint">
      </div>
      <div class="field">
        <label for="birth-time">जन्म समय</label>
        <span class="hint" id="time-hint">24 घंटे में, जैसे 14:35। अगर समय पता न हो तो कृपया पढ़ें <a href="trust.html#time">यह नोट</a>।</span>
        <input type="time" id="birth-time" name="birth-time" required aria-describedby="time-hint">
      </div>
    </div>

    <div class="field">
      <label for="place">जन्म स्थान</label>
      <span class="hint" id="place-hint">जहाँ जन्म हुआ वह शहर चुनें। सूची में न हो तो नीचे "अन्य जगह" चुनें।</span>
      <select id="place" name="place" required aria-describedby="place-hint"></select>
    </div>

    <details class="advanced" id="manual-location">
      <summary>अपनी जगह के अक्षांश-देशांतर भरें</summary>
      <div class="grid-2">
        <div class="field">
          <label for="place-name">जगह का नाम</label>
          <input type="text" id="place-name" name="place-name" autocomplete="off">
        </div>
        <div class="field">
          <label for="tz-offset">UTC से अंतर (मिनटों में)</label>
          <span class="hint" id="tz-hint">भारत के लिए 330</span>
          <input type="number" id="tz-offset" name="tz-offset" value="330" step="1" aria-describedby="tz-hint">
        </div>
        <div class="field">
          <label for="lat">अक्षांश (latitude)</label>
          <span class="hint" id="lat-hint">उत्तर धनात्मक, दक्षिण ऋणात्मक। जैसे दिल्ली 28.61</span>
          <input type="number" id="lat" name="lat" step="0.0001" aria-describedby="lat-hint">
        </div>
        <div class="field">
          <label for="lon">देशांतर (longitude)</label>
          <span class="hint" id="lon-hint">पूर्व धनात्मक, पश्चिम ऋणात्मक। जैसे दिल्ली 77.21</span>
          <input type="number" id="lon" name="lon" step="0.0001" aria-describedby="lon-hint">
        </div>
      </div>
    </details>

    <div class="error-msg" id="form-error" role="alert" tabindex="-1"></div>

    <p>
      <button class="btn" type="submit" id="submit-btn">कुंडली बनाएँ</button>
      <button class="btn secondary" type="button" id="print-btn" hidden>प्रिंट / PDF सेव करें</button>
    </p>
    <p class="status" id="engine-status" role="status" aria-live="polite"></p>
  </fieldset>
</form>

<div id="result" aria-live="polite" hidden></div>

<section class="card" aria-labelledby="after-title">
  <h2 id="after-title">इसके बाद</h2>
  <p>कुंडली बनने के बाद आप ₹199 की विस्तृत रिपोर्ट WhatsApp पर मँगा सकते हैं — जन्म विवरण दोबारा भरने की ज़रूरत नहीं, बटन आपकी जानकारी के साथ संदेश तैयार कर देता है।</p>
  <p><a class="btn secondary" id="order-link" data-phone="${WA}" href="${waLink(ORDER_MSG)}">WhatsApp पर रिपोर्ट मँगाएँ</a></p>
  <h3>₹${UPI_AMOUNT} का भुगतान</h3>
  ${upiBlock()}
</section>

<div class="callout">
  <p><strong>जन्म समय ज़रूरी क्यों है:</strong> लग्न और भाव जन्म समय पर टिके हैं। चार मिनट के अंतर से लग्न का अंश बदलता है, और लगभग दो घंटे में लग्न राशि ही बदल जाती है। राशि और नक्षत्र चंद्रमा से बनते हैं, इसलिए वे ज़्यादातर समय सही रहते हैं।</p>
</div>
`;

const reportBody = `
<h1>₹199 की विस्तृत कुंडली रिपोर्ट</h1>
<p class="lead">वेबसाइट पर कुंडली की गणना मुफ़्त है। रिपोर्ट में उसी कुंडली का विस्तृत फलादेश और आगे की दशाएँ होती हैं।</p>

<div class="card price-card">
  <p class="price">₹199 <small>एक रिपोर्ट</small></p>
  <p><strong>${REPORT_FULL}</strong></p>
  <p class="small">PDF, हिंदी में, मोबाइल पर पढ़ने लायक</p>
  <p><a class="btn" href="${waLink(ORDER_MSG)}" rel="noopener">WhatsApp पर ऑर्डर करें</a></p>
  <p class="small">कार्ड या नेटबैंकिंग (Razorpay) बाद में जुड़ेगा। अभी भुगतान UPI से होता है।</p>
  <p class="small"><strong>${BOTH_LINE}</strong></p>
</div>

<section class="card" aria-labelledby="pay-title">
  <h2 id="pay-title">₹199 का भुगतान कैसे करें</h2>
  ${upiBlock()}
  <p class="small">भुगतान से पहले WhatsApp पर जन्म तिथि, समय और जगह भेज दें, ताकि रिपोर्ट उसी कुंडली से बने। कार्ड नंबर, CVV, OTP या UPI PIN कभी न माँगेंगे और न भेजें — हमें सिर्फ़ भुगतान का स्क्रीनशॉट चाहिए।</p>
</section>

<section class="card" aria-labelledby="inside-title">
  <h2 id="inside-title">रिपोर्ट में क्या होता है</h2>
  <ul class="checklist">
    <li>आपकी पूरी कुंडली: ग्रह, भाव, नवांश, नक्षत्र — तारीखों और अंशों के साथ</li>
    <li>बारहों भावों का फल, एक-एक करके</li>
    <li>करियर और काम, पैसा, पढ़ाई, परिवार, स्वास्थ्य और रिश्तों पर अलग-अलग हिस्से</li>
    <li>विंशोत्तरी दशा: आगे की महादशाएँ और अंतर्दशाएँ, तारीखों के साथ</li>
    <li>अगले 12 महीनों का गोचर — गुरु, शनि, राहु-केतु और मंगल की चाल</li>
    <li>आपके जन्म नक्षत्र और चरण का अर्थ</li>
    <li>परंपरागत उपाय — सुझाव के तौर पर, कोई दबाव नहीं</li>
  </ul>
  <p class="small">नमूना रिपोर्ट देखकर पहले अंदाज़ा लगा लें: <a href="sample.html">नमूना रिपोर्ट</a></p>
</section>

<section class="card" aria-labelledby="compare-title">
  <h2 id="compare-title">क्या मुफ़्त है, क्या ₹199 का</h2>
  <div class="table-wrap">
  <table>
    <caption class="sr-only">मुफ़्त और सशुल्क सुविधाओं की तुलना</caption>
    <thead>
      <tr><th scope="col">सुविधा</th><th scope="col">वेबसाइट पर (मुफ़्त)</th><th scope="col">₹199 रिपोर्ट</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">राशि, नक्षत्र, चरण</th><td>हाँ</td><td>हाँ</td></tr>
      <tr><th scope="row">लग्न और ग्रहों के अंश</th><td>हाँ</td><td>हाँ</td></tr>
      <tr><th scope="row">भाव कुंडली और नवांश</th><td>हाँ</td><td>हाँ</td></tr>
      <tr><th scope="row">विंशोत्तरी दशा (तारीखों के साथ)</th><td>हाँ</td><td>हाँ</td></tr>
      <tr><th scope="row">बारहों भावों का फल</th><td>नहीं</td><td>हाँ</td></tr>
      <tr><th scope="row">करियर, पैसा, रिश्तों पर विस्तार</th><td>नहीं</td><td>हाँ</td></tr>
      <tr><th scope="row">अगले 12 महीनों का गोचर</th><td>नहीं</td><td>हाँ</td></tr>
      <tr><th scope="row">परंपरागत उपाय</th><td>नहीं</td><td>हाँ</td></tr>
      <tr><th scope="row">PDF डाउनलोड</th><td>नहीं</td><td>हाँ</td></tr>
    </tbody>
  </table>
  </div>
</section>

<section class="card" aria-labelledby="how-title">
  <h2 id="how-title">ऑर्डर कैसे होता है</h2>
  <ol class="plain-list">
    <li>WhatsApp पर संदेश भेजें। जन्म तिथि, जन्म समय और जगह लिखें।</li>
    <li>₹${UPI_AMOUNT} इस UPI पर भेजें: <strong>${UPI_ID}</strong> (या ऊपर दिया QR स्कैन करें)।</li>
    <li>भुगतान का स्क्रीनशॉट WhatsApp पर भेजें।</li>
    <li>5-10 मिनट में आपकी कुंडली की रिपोर्ट बनकर WhatsApp और ईमेल पर PDF भेज दी जाती है। किसी कारण देर हो तो 7 दिन के अंदर हर हाल में पहुँचती है।</li>
  </ol>
  <p class="small">रिपोर्ट तैयार होने में लगने वाला समय ऑर्डर के समय WhatsApp पर बता दिया जाता है। कार्ड या OTP की जानकारी यहाँ न माँगें और न भेजें — हम सिर्फ़ UPI लिंक भेजते हैं।</p>
  <p><a class="btn" href="${waLink(ORDER_MSG)}" rel="noopener">WhatsApp पर संदेश भेजें</a></p>
  <p class="small">या सीधे WhatsApp पर बात करें: ${waNumberLink()}</p>
</section>

<section class="card" aria-labelledby="refund-title">
  <h2 id="refund-title">रिफंड</h2>
  ${REFUND_RULES}
  <p>पूरी नीति: <a href="refund.html">रिफंड नीति</a> · नियम: <a href="terms.html">नियम और शर्तें</a></p>
</section>

<div class="callout">
  <p><strong>हमारी गारंटी:</strong> ${GUARANTEE}</p>
</div>
`;

const rashifalBody = `
<h1>आज का राशिफल</h1>
<p class="lead">हर दिन चंद्रमा की असली स्थिति से। जिस भाव में चंद्रमा आपकी राशि से होता है, परंपरा उसी से दिन का भाव बताती है।</p>
<p id="today-line" class="card small" role="status" aria-live="polite">आज का गोचर लोड हो रहा है…</p>

<h2>बारहों राशियाँ</h2>
<div class="rashi-grid" id="rashi-grid"></div>

<section class="card" aria-labelledby="rf-method">
  <h2 id="rf-method">यह कैसे निकाला जाता है</h2>
  <p>चंद्रमा हर राशि में लगभग ढाई दिन रहता है। हमारी वेबसाइट चंद्रमा की स्थिति Swiss Ephemeris से निकालती है और आपकी राशि से भाव गिनती है। यह वही चंद्र-गोचर है जो पंचांगों में देखा जाता है।</p>
  <p class="small">यह पाठ परंपरा पर आधारित है, भविष्यवाणी नहीं। इसे एक सोचने का संकेत मानें, फैसले का आधार नहीं। कोई भी बड़ा फैसला अपनी समझ और सलाह से लें।</p>
</section>
`;

function rashiPageBody(i) {
  const info = RASHI_INFO[i];
  const others = RASHI_INFO.map((r, j) => (j === i ? '' : `<li><a href="${SLUGS[j]}.html">${r.name} राशि</a></li>`)).join('');
  return `
<h1>${info.name} राशि (${info.en})</h1>
<p class="lead">${info.name} राशि का स्वामी ${info.lord} है, तत्व ${info.tatva} और चिह्न ${info.chinh}।</p>

<div id="rashi-focus" aria-live="polite"></div>

<section class="card" aria-labelledby="abt">
  <h2 id="abt">${info.name} राशि का स्वभाव — परंपरा के अनुसार</h2>
  <p>${info.text}</p>
  <dl class="facts">
    <div><dt>स्वामी ग्रह</dt><dd>${info.lord}</dd></div>
    <div><dt>तत्व</dt><dd>${info.tatva}</dd></div>
    <div><dt>चिह्न</dt><dd>${info.chinh}</dd></div>
    <div><dt>राशि क्रम</dt><dd>${i + 1}वीं</dd></div>
  </dl>
  <p class="small">यह परंपरागत वर्णन है। किसी व्यक्ति का स्वभाव उसकी पूरी कुंडली से देखा जाता है, सिर्फ़ राशि से नहीं। अपनी पूरी कुंडली <a href="../kundli.html">यहाँ मुफ़्त बनाएँ</a>।</p>
</section>

<section class="card" aria-labelledby="others">
  <h2 id="others">बाकी राशियाँ</h2>
  <ul class="plain-list">${others}</ul>
</section>
`;
}

const trustBody = `
<h1>भरोसा और नियम</h1>
<p class="lead">यह पेज बताता है कि क्या मुफ़्त है, क्या पैसे का, गणना कैसे होती है, हमने उसे कैसे जाँचा, और आपका डेटा कहाँ जाता है।</p>

<section class="card" aria-labelledby="freepaid">
  <h2 id="freepaid">क्या मुफ़्त, क्या पैसे का</h2>
  <p><strong>मुफ़्त:</strong> पूरी कुंडली की गणना — राशि, नक्षत्र, चरण, लग्न, नवांश, नौ ग्रहों के अंश, भाव कुंडली, विंशोत्तरी दशा। साथ में रोज़ का राशिफल। इसके लिए न लॉगिन, न ईमेल, न फ़ोन नंबर।</p>
  <p><strong>₹199 का:</strong> ${REPORT_FULL} विवरण <a href="report.html">रिपोर्ट पेज</a> पर।</p>
  <p class="small">कोई छिपा शुल्क नहीं। वेबसाइट पर कुछ भी खरीदने से पहले आपको पता रहता है कि कितना देना है।</p>
</section>

<section class="card" aria-labelledby="method">
  <h2 id="method">गणना का तरीका</h2>
  <ul class="plain-list">
    <li><strong>इंजन:</strong> Swiss Ephemeris (WebAssembly संस्करण), वही खगोलीय लाइब्रेरी जो पेशेवर ज्योतिष सॉफ़्टवेयर में इस्तेमाल होती है।</li>
    <li><strong>अयनांश:</strong> लाहिरी (चित्रापक्ष)।</li>
    <li><strong>राहु-केतु:</strong> माध्य (mean) स्थिति। कुछ लोग सत्य (true) नोड लेते हैं — तब राहु-केतु में एक डिग्री तक का अंतर आ सकता है।</li>
    <li><strong>भाव:</strong> पूर्ण राशि (whole sign) — लग्न वाली पूरी राशि पहला भाव।</li>
    <li><strong>नवांश:</strong> हर राशि के नौ भाग, 3°20′ के।</li>
    <li><strong>दशा:</strong> विंशोत्तरी, जन्म नक्षत्र से; वर्ष 365.2425 दिन का।</li>
    <li><strong>समय क्षेत्र:</strong> जन्म की तारीख पर जो UTC अंतर लागू था, वही लिया जाता है (IANA समय-क्षेत्र डेटा से)। भारत में 1945 से पहले +05:30 मानक नहीं था — 1942–45 में +06:30 चला, और उससे पहले कलकत्ता/बॉम्बे का स्थानीय समय। इसलिए पुराने जन्मों में कुंडली पर लागू समय क्षेत्र नतीजे में साफ़ लिखा जाता है।</li>
  </ul>
</section>

<section class="card" aria-labelledby="checked">
  <h2 id="checked">गणना की जाँच</h2>
  <p>हमने अपनी गणना दो तरह से जाँची:</p>
  <ol class="plain-list">
    <li><strong>प्रकाशित कुंडली से:</strong> 15 अगस्त 1947, 00:00, नई दिल्ली की कुंडली कई जगह छपी है। हमारे नतीजे — लग्न वृषभ 7°43′56″, चंद्र कर्क 3°59′01″ पुष्य (चरण 1), सूर्य कर्क 27°59′20″, मंगल मिथुन 7°27′22″, बुध कर्क 13°40′27″, गुरु तुला 25°52′40″ — प्रकाशित मानों से मिलते हैं। उसी कुंडली की दशा भी मिलती है: अक्टूबर 2026 में मंगल महादशा, राहु अंतर्दशा।</li>
    <li><strong>पंचांग से:</strong> 31 दिसंबर 2026, दिल्ली के पंचांग में अष्टमी 12:32 PM तक, हस्त नक्षत्र 4:13 PM तक और शोभन योग 12:26 PM तक है। हमारी गणना इन्हें 12:33, 4:14 और 12:27 पर बदलती है — एक मिनट का अंतर, जो मिनट-पूर्णांकन से आता है।</li>
  </ol>
  <p class="small">इसका मतलब यह नहीं कि हर जगह हमारा नतीजा किसी भी सॉफ़्टवेयर से बिल्कुल न मिले। अयनांश, नोड या भाव पद्धति बदलने पर अंतर आ सकता है — हम अपनी पद्धति ऊपर साफ़ लिखते हैं।</p>
</section>

<section class="card" aria-labelledby="limits">
  <h2 id="limits">सीमाएँ, जो आपको पता होनी चाहिए</h2>
  <ul class="plain-list">
    <li><strong>जन्म समय:</strong> लग्न और भाव जन्म समय पर टिके हैं। समय गलत हो तो लग्न बदल सकता है। राशि और नक्षत्र चंद्रमा से बनते हैं, इसलिए वे अक्सर सही रहते हैं।</li>
    <li><strong>तारीख की सीमा:</strong> ग्रह डेटा 1801 से 2398 तक है।</li>
    <li><strong>फलादेश:</strong> परंपरा पर आधारित है। इसे सलाह की तरह पढ़ें; चिकित्सा, कानूनी या पैसे के फैसलों का आधार नहीं होना चाहिए।</li>
  </ul>
  <h3 id="time">जन्म समय न पता हो तो</h3>
  <p>अगर जन्म समय ठीक-ठीक पता नहीं है, तो दोपहर 12:00 डालकर राशि और नक्षत्र देख सकते हैं — ये अक्सर सही आते हैं। लेकिन लग्न और भाव उस पर भरोसे लायक नहीं रहेंगे। ऐसे में रिपोर्ट मँगाने से पहले WhatsApp पर बता दें, ताकि सही बात लिखी जाए।</p>
</section>

<section class="card" id="guarantee" aria-labelledby="guarantee-title">
  <h2 id="guarantee-title">हमारी गारंटी</h2>
  <p><strong>${GUARANTEE}</strong></p>
</section>

<section class="card" aria-labelledby="privacy">
  <h2 id="privacy">आपका डेटा</h2>
  <ul class="plain-list">
    <li>कुंडली की गणना आपके ब्राउज़र में होती है। जन्म तिथि, समय और जगह हमारे सर्वर पर नहीं जाते — वेबसाइट पर ऐसा कोई सर्वर ही नहीं है जो उन्हें ले।</li>
    <li>कोई ट्रैकिंग, कोई विज्ञापन कोड, कोई कुकी नहीं।</li>
    <li>WhatsApp पर ऑर्डर करने पर आपकी जानकारी WhatsApp चैट में रहती है, सिर्फ़ रिपोर्ट बनाने के लिए।</li>
    <li>पेज खुलने पर गणना की लाइब्रेरी (लगभग 3 MB) डाउनलोड होती है, उसके बाद कुंडली बनाने में इंटरनेट की ज़रूरत नहीं।</li>
  </ul>
</section>

<section class="card" aria-labelledby="refund">
  <h2 id="refund">रिफंड नीति</h2>
  <p>कुंडली रिपोर्ट एक डिजिटल सेवा है। नियम छोटे में:</p>
  ${REFUND_RULES}
  <p>पूरी नीति और रिफंड माँगने का तरीका: <a href="refund.html">रिफंड नीति</a>।</p>
</section>

<section class="card" aria-labelledby="contact">
  <h2 id="contact">संपर्क</h2>
  <p>WhatsApp: ${waNumberLink(CONTACT_MSG)}</p>
  <p class="small">संपर्क सिर्फ़ WhatsApp पर है। कार्ड नंबर, CVV, OTP या पासवर्ड कभी न माँगे जाएँगे — कोई ऐसा माँगे तो वह हम नहीं हैं।</p>
</section>
`;

/* ------------------------------------------------------------------ */
/* Sample report (real numbers, computed with the same engine)        */
/* ------------------------------------------------------------------ */

const swe = await initEngine();
const sampleKundli = computeKundli({
  year: 1995, month: 3, day: 15, hour: 10, minute: 20,
  zone: 'Asia/Kolkata', lat: 26.8467, lon: 80.9462,
  placeLabel: 'लखनऊ', placeSub: 'उत्तर प्रदेश',
});

const sampleBody = `
<h1>नमूना रिपोर्ट</h1>
<p class="lead">यह एक उदाहरण है — किसी असली व्यक्ति की कुंडली नहीं। इससे देखिए कि आपकी कुंडली में क्या-क्या मिलेगा और किस तरह लिखा जाएगा।</p>

<div class="callout">
  <p><strong>उदाहरण के लिए चुना गया जन्म विवरण:</strong> 15 मार्च 1995, सुबह 10:20, लखनऊ (26.8467° उ., 80.9462° पू., IST +05:30)।</p>
  <p class="small">नीचे के सारे अंक असली गणना से हैं, वही इंजन जो मुफ़्त कुंडली में चलता है।</p>
</div>

<div id="sample-result">
${renderKundli(sampleKundli)}
</div>

<section class="card" aria-labelledby="paid-part">
  <h2 id="paid-part">₹199 रिपोर्ट में इसके आगे क्या आता है</h2>
  <p>ऊपर जो दिखा वह कुंडली की गणना है — यह मुफ़्त मिलती है। ₹199 की रिपोर्ट में उसी कुंडली का लिखा हुआ हिस्सा जुड़ता है:</p>
  <ul class="checklist">
    <li>बारहों भावों का फल, एक-एक करके, आपके ग्रहों के हिसाब से</li>
    <li>करियर और काम, पैसा, पढ़ाई, परिवार, स्वास्थ्य, रिश्ते — अलग-अलग हिस्से</li>
    <li>विंशोत्तरी दशा का आगे का हिसाब: कौन-सी दशा कब, और उसमें क्या देखना है</li>
    <li>अगले 12 महीनों का गोचर — गुरु, शनि, राहु-केतु और मंगल</li>
    <li>जन्म नक्षत्र और चरण का अर्थ</li>
    <li>परंपरागत उपाय, सुझाव के तौर पर</li>
  </ul>
  <p><a class="btn" href="${waLink(ORDER_MSG)}" rel="noopener">WhatsApp पर ऑर्डर करें</a> <a class="btn secondary" href="kundli.html">अपनी कुंडली बनाएँ</a></p>
  <p class="small"><strong>${GUARANTEE}</strong> पूरी बात <a href="trust.html#limits">भरोसा और नियम</a> पेज पर।</p>
</section>
`;


const formBody = `
<h1>संपर्क फ़ॉर्म</h1>
<p class="lead">नाम, जन्म तारीख, जन्म समय, जन्म स्थान, मोबाइल और ईमेल भरें — रिपोर्ट इन्हीं से बनती है और 5-10 मिनट में आपके ईमेल और WhatsApp पर पहुँचती है। कोई लॉगिन नहीं।</p>

<div class="callout">
  <p><strong>जन्म का सही समय न हो तो 12:00 बजे डालें</strong> — कुंडली उसी से बनेगी। राशि और नक्षत्र अक्सर सही आते हैं; लग्न और भाव समय पर टिके हैं, इसलिए सही समय हो तो बेहतर।</p>
</div>

<p><a class="btn" href="${FORM_URL}" rel="noopener">फ़ॉर्म नए पेज में खोलें</a></p>
<p class="small">फ़ॉर्म नए पेज में खुलेगा — बड़े बटन और बड़े अक्षर, मोबाइल पर भरना आसान रहेगा।</p>

<section class="card" aria-labelledby="what-title">
  <h2 id="what-title">फ़ॉर्म में क्या पूछा जाएगा</h2>
  <ul class="plain-list">
    <li><strong>आपका नाम</strong> — ज़रूरी</li>
    <li><strong>जन्म तारीख</strong> (DD/MM/YYYY) — ज़रूरी</li>
    <li><strong>जन्म समय</strong> (HH:MM, 24 घंटे) — ज़रूरी। <em>जन्म का सही समय न हो तो 12:00 बजे डालें — कुंडली उसी से बनेगी।</em></li>
    <li><strong>जन्म स्थान</strong> (शहर/गाँव, ज़िला, राज्य) — ज़रूरी</li>
    <li><strong>मोबाइल नंबर</strong> (WhatsApp) — ज़रूरी</li>
    <li><strong>ईमेल</strong> — ज़रूरी, रिपोर्ट यहीं भेजी जाएगी</li>
    <li><strong>आपको क्या चाहिए?</strong> — पूरी रिपोर्ट (₹199) या सिर्फ़ तीन सवालों के जवाब (₹51)</li>
    <li><strong>आप क्या जानना चाहते हैं?</strong> — वैकल्पिक</li>
  </ul>
  <p>जन्म विवरण इसलिए चाहिए कि रिपोर्ट उसी से बनती है — 5-10 मिनट में PDF बनकर आपके ईमेल और WhatsApp पर पहुँच जाती है। हर entry के साथ तारीख और समय अपने आप जुड़ जाता है।</p>
</section>

<section class="card" aria-labelledby="which-title">
  <h2 id="which-title">रिपोर्ट या सवाल — क्या चुनें</h2>
  <p><strong>${REPORT_FULL}</strong></p>
  <p><strong>₹51 — ${CONSULT_LINE}</strong></p>
  <p class="upi-tap"><a class="btn secondary" href="${UPI_TAP_CONSULT}">UPI से ₹${CONSULT_PRICE} भरें</a></p>
  <p class="small">${TAP_NOTE}</p>
  <p class="small"><strong>${BOTH_LINE}</strong></p>
</section>

<section class="card" aria-labelledby="wa-title">
  <h2 id="wa-title">या सीधे WhatsApp पर</h2>
  <p>फ़ॉर्म भरने का मन न हो तो सीधे WhatsApp पर लिख दें: ${waNumberLink(CONTACT_MSG)}</p>
  <p><a class="btn secondary" href="${waLink(CONTACT_MSG)}" rel="noopener">WhatsApp पर लिखें</a></p>
</section>

<section class="card" aria-labelledby="where-title">
  <h2 id="where-title">जवाब कहाँ जाते हैं</h2>
  <p>फ़ॉर्म की entries विकाश के Google खाते में जाती हैं (Google Forms + Sheet)। हर entry के साथ तारीख और समय अपने आप जुड़ जाता है। कोई विज्ञापन नहीं, कोई ट्रैकिंग नहीं।</p>
</section>
`;

const notFoundBody = `
<h1>यह पेज नहीं मिला</h1>
<p class="lead">जिस पते पर आप आए हैं वह मौजूद नहीं है।</p>
<p><a class="btn" href="index.html">होम पर जाएँ</a> <a class="btn secondary" href="kundli.html">कुंडली बनाएँ</a></p>
`;

/* ------------------------------------------------------------------ */
/* Write                                                              */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Terms & Refund pages                                               */
/* ------------------------------------------------------------------ */

const termsBody = `
<h1>नियम और शर्तें</h1>
<p class="lead">यह पेज बताता है कि कुंडली विद्या की सेवा क्या है, दाम कितने हैं, डिलीवरी कैसे होती है और किन बातों का ध्यान रखना है। छोटा और साफ़ रखा गया है।</p>

<section class="card" aria-labelledby="service">
  <h2 id="service">सेवा क्या है</h2>
  <p>कुंडली विद्या एक डिजिटल ज्योतिष सेवा है। इसमें दो चीज़ें मिलती हैं:</p>
  <ul class="plain-list">
    <li><strong>विस्तृत कुंडली रिपोर्ट</strong> — आपकी जन्म कुंडली का लिखा हुआ फलादेश, PDF में।</li>
    <li><strong>ज्योतिष परामर्श</strong> — अपनी कुंडली के बारे में सीधे बातचीत।</li>
  </ul>
  <p>दोनों सेवाएँ पूरी तरह डिजिटल हैं — WhatsApp या ईमेल पर मिलती हैं, कोई सामान डाक से नहीं भेजा जाता। वेबसाइट पर कुंडली बनाना हमेशा मुफ़्त है, उसके लिए लॉगिन की ज़रूरत नहीं।</p>
</section>

<section class="card" aria-labelledby="price">
  <h2 id="price">दाम</h2>
  <ul class="plain-list">
    <li><strong>₹${PRICE}</strong> — ${REPORT_FULL}</li>
    <li><strong>तीन सवालों के जवाब — ₹${CONSULT_PRICE}</strong> — ${CONSULT_LINE}</li>
  </ul>
  <p class="small"><strong>${BOTH_LINE}</strong></p>
  <p>कोई छिपा शुल्क नहीं। वेबसाइट पर जो दाम लिखा है, वही देना होता है। दाम बदले तो वेबसाइट पर पहले दिखेगा, पुराने ऑर्डर पर लागू नहीं होगा।</p>
</section>

<section class="card" aria-labelledby="delivery">
  <h2 id="delivery">डिलीवरी</h2>
  <p>${DELIVERY_PARA}</p>
  <ul class="plain-list">
    <li>रिपोर्ट PDF में — आप जो ईमेल/WhatsApp ऑर्डर में देते हैं, वहीं भेजी जाती है।</li>
    <li>आम तौर पर 5-10 मिनट; देर हो तो भी 7 दिन के अंदर हर हाल में।</li>
    <li>परामर्श का समय WhatsApp पर तय होता है।</li>
  </ul>
</section>

<section class="card" aria-labelledby="duty">
  <h2 id="duty">आपकी ज़िम्मेदारी — सही जन्म विवरण</h2>
  <p>कुंडली आपकी दी हुई जन्म तिथि, जन्म समय और जन्म जगह से बनती है। इनमें गलती हो तो कुंडली किसी और की बन जाएगी, इसलिए भेजने से पहले एक बार जाँच लें।</p>
  <p>गलत जन्म विवरण देने पर रिपोर्ट दोबारा नहीं बनती और पैसा वापस नहीं मिलता — लेकिन <strong>एक बार</strong> सही विवरण देने पर रिपोर्ट दोबारा बना दी जाती है।</p>
</section>

<section class="card" aria-labelledby="guarantee">
  <h2 id="guarantee">हमारी गारंटी — 100% शुद्ध कुंडली</h2>
  <p><strong>${GUARANTEE}</strong></p>
  <ul class="plain-list">
    <li>गणना Swiss Ephemeris से, लाहिरी अयनांश पर — वही गणित जो पेशेवर ज्योतिष सॉफ़्टवेयर में चलता है।</li>
    <li>राशि, नक्षत्र, लग्न, नवांश और दशा — सब गणना से बनते हैं, अंदाज़े से नहीं।</li>
    <li>फलादेश परंपरा से लिखा जाता है — उसे मार्गदर्शन की तरह पढ़ें, चिकित्सा/कानूनी/निवेश के फैसलों का आधार न बनाएँ।</li>
  </ul>
</section>

<section class="card" aria-labelledby="refund-link">
  <h2 id="refund-link">रद्द करना और रिफंड</h2>
  ${REFUND_RULES}
  <p>रिफंड मंज़ूर होने पर रकम 5 कार्यदिवस में उसी UPI पर वापस भेजी जाती है। रिफंड request का तरीका <a href="refund.html">रिफंड नीति</a> पेज पर है।</p>
</section>

<section class="card" aria-labelledby="law">
  <h2 id="law">लागू कानून</h2>
  <p>इन शर्तों पर भारत का कानून लागू होता है। कोई बात उलझे तो पहले WhatsApp या ईमेल पर बात करके सुलझाने की कोशिश की जाएगी।</p>
</section>

<section class="card" aria-labelledby="biz">
  <h2 id="biz">व्यवसाय और संपर्क</h2>
  <p><strong>${BIZ_NAME}</strong><br>
  ईमेल: <a href="mailto:${BIZ_EMAIL}">${BIZ_EMAIL}</a><br>
  पता: ${BIZ_ADDRESS}<br>
  WhatsApp: ${waNumberLink(CONTACT_MSG)}</p>
  <p class="small">यह पेज आखिरी बार 31 दिसंबर 2026 को अपडेट हुआ।</p>
</section>
`;

const refundBody = `
<h1>रिफंड नीति</h1>
<p class="lead">कुंडली रिपोर्ट (₹${PRICE}) और ज्योतिष परामर्श (₹${CONSULT_PRICE}) — दोनों डिजिटल सेवाएँ हैं। रिफंड के नियम नीचे पूरे लिखे हैं, कुछ छिपा नहीं।</p>

<section class="card" aria-labelledby="rules">
  <h2 id="rules">डिलीवरी</h2>
  <p>${DELIVERY_PARA}</p>
</section>

<section class="card" aria-labelledby="rules2">
  <h2 id="rules2">रिफंड के नियम</h2>
  ${REFUND_RULES}
</section>

<section class="card" aria-labelledby="how">
  <h2 id="how">रिफंड कैसे माँगें</h2>
  <p>ईमेल करें: <a href="mailto:${BIZ_EMAIL}?subject=Refund%20request">${BIZ_EMAIL}</a> — विषय में "Refund" लिखें। साथ में अपना नाम, ऑर्डर की तारीख और भुगतान का UTR/संदर्भ संख्या भेजें।</p>
  <p>रिफंड मंज़ूर होने पर <strong>रिफंड 5 कार्यदिवस में उसी UPI पर वापस भेजा जाता है</strong> जिससे भुगतान आया था।</p>
</section>

<section class="card" aria-labelledby="not">
  <h2 id="not">किन हालत में रिफंड नहीं</h2>
  <ul class="plain-list">
    <li>रिपोर्ट deliver हो चुकी है (PDF भेज दी गई है)।</li>
    <li>7 दिन बीत चुके हैं।</li>
    <li>जन्म विवरण गलत दिया गया था — ऐसे में एक बार सुधार कर रिपोर्ट दोबारा बन जाएगी, पैसा वापस नहीं होगा।</li>
  </ul>
</section>

<section class="card" aria-labelledby="biz2">
  <h2 id="biz2">व्यवसाय और संपर्क</h2>
  <p><strong>${BIZ_NAME}</strong><br>
  ईमेल: <a href="mailto:${BIZ_EMAIL}">${BIZ_EMAIL}</a><br>
  पता: ${BIZ_ADDRESS}<br>
  WhatsApp: ${waNumberLink(CONTACT_MSG)}</p>
  <p class="small">पूरे नियम <a href="terms.html">नियम और शर्तें</a> पेज पर भी हैं। आखिरी अपडेट: 31 दिसंबर 2026।</p>
</section>
`;

const pages = [
  {
    file: 'index.html', active: 'index.html',
    title: 'कुंडली विद्या — मुफ़्त जन्म कुंडली, असली ग्रह-गणित से',
    desc: 'जन्म तिथि, समय और जगह से मुफ़्त जन्म कुंडली। राशि, नक्षत्र, चरण, लग्न, नवांश और विंशोत्तरी दशा — Swiss Ephemeris से, हिंदी में, बिना लॉगिन।',
    body: homeBody,
  },
  {
    file: 'kundli.html', active: 'kundli.html',
    title: 'मुफ़्त जन्म कुंडली बनाएँ — राशि, नक्षत्र, लग्न, दशा | कुंडली विद्या',
    desc: 'जन्म तिथि, समय और जगह भरकर तुरंत मुफ़्त कुंडली: राशि, नक्षत्र और चरण, लग्न, नवांश, ग्रहों के अंश और विंशोत्तरी दशा। गणना आपके ब्राउज़र में।',
    body: kundliBody,
    scripts: '<script type="module" src="assets/app.js"></script>\n<script src="assets/upi.js"></script>',
  },
  {
    file: 'report.html', active: 'report.html',
    title: '₹199 विस्तृत कुंडली रिपोर्ट — क्या मिलता है | कुंडली विद्या',
    desc: '₹199 में विस्तृत कुंडली रिपोर्ट: बारहों भावों का फल, करियर, पैसा, रिश्ते, आगे की दशाएँ और गोचर, PDF में। मुफ़्त और सशुल्क में साफ़ फ़र्क़।',
    body: reportBody,
    scripts: '<script src="assets/upi.js"></script>',
  },
  {
    file: 'sample.html', active: 'report.html',
    title: 'नमूना कुंडली रिपोर्ट | कुंडली विद्या',
    desc: 'नमूना रिपोर्ट: देखिए कुंडली विद्या की रिपोर्ट में क्या-क्या होता है — असली गणना के साथ।',
    body: sampleBody,
  },
  {
    file: 'rashifal.html', active: 'rashifal.html',
    title: 'आज का राशिफल — बारहों राशियाँ | कुंडली विद्या',
    desc: 'आज का राशिफल चंद्रमा की असली स्थिति से — मेष से मीन तक बारहों राशियों के लिए, हर दिन।',
    body: rashifalBody,
    scripts: '<script type="module" src="assets/rashifal.js"></script>',
  },
  {
    file: 'form.html', active: 'form.html',
    title: 'संपर्क फ़ॉर्म — नाम और नंबर छोड़ें | कुंडली विद्या',
    desc: 'कुंडली विद्या से बात करनी है? नाम और मोबाइल नंबर छोड़ें — विकाश खुद बात करेंगे। नंबर सिर्फ़ बात करने के लिए है।',
    body: formBody,
  },
  {
    file: 'trust.html', active: 'trust.html',
    title: 'भरोसा और नियम — क्या मुफ़्त, क्या पैसे का, रिफंड | कुंडली विद्या',
    desc: 'कुंडली विद्या पर क्या मुफ़्त है और क्या ₹199 का, गणना का तरीका, जाँच के नतीजे, आपका डेटा और रिफंड नीति।',
    body: trustBody,
  },
  {
    file: 'terms.html', active: '',
    title: 'नियम और शर्तें | कुंडली विद्या',
    desc: 'कुंडली विद्या की सेवा, दाम (रिपोर्ट ₹199, परामर्श ₹51), डिलीवरी 7 दिन में, सही जन्म विवरण की ज़िम्मेदारी और ज्योतिष की सीमाएँ।',
    body: termsBody,
  },
  {
    file: 'refund.html', active: '',
    title: 'रिफंड नीति | कुंडली विद्या',
    desc: 'रिफंड नीति: रिपोर्ट 7 दिन में, न मिले तो 7 दिन के अंदर पूरा रिफंड; deliver होने के बाद रिफंड नहीं; गलत जन्म विवरण पर एक बार सुधार।',
    body: refundBody,
  },
  {
    file: '404.html', active: '',
    title: 'पेज नहीं मिला | कुंडली विद्या',
    desc: 'यह पेज मौजूद नहीं है।',
    body: notFoundBody,
  },
];

for (const p of pages) {
  fs.writeFileSync(path.join(ROOT, p.file), layout(p));
}

// Rashi pages
for (let i = 0; i < 12; i += 1) {
  const info = RASHI_INFO[i];
  const file = `rashi/${SLUGS[i]}.html`;
  const html = layout({
    file, active: 'rashifal.html', prefix: '../',
    bodyAttrs: ` data-root=".." data-rashi="${i}"`,
    title: `${info.name} राशि — स्वभाव, स्वामी और आज का गोचर | कुंडली विद्या`,
    desc: `${info.name} राशि (${info.en}): स्वामी ${info.lord}, तत्व ${info.tatva}। आज चंद्रमा किस भाव में है और परंपरा क्या कहती है।`,
    body: rashiPageBody(i),
    scripts: '<script type="module" src="../assets/rashifal.js"></script>',
  });
  fs.writeFileSync(path.join(ROOT, file), html);
}

// sitemap
const urls = ['index.html', 'kundli.html', 'report.html', 'sample.html', 'rashifal.html', 'trust.html',
  'form.html', 'terms.html', 'refund.html',
  ...SLUGS.map((s) => `rashi/${s}.html`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${BASE_URL}/${u}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemap);

fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${BASE_URL}/sitemap.xml
`);

fs.writeFileSync(path.join(ROOT, '.nojekyll'), '');

console.log('pages written:', pages.length + 12);
console.log('sample kundli:', sampleKundli.grahas.find((g) => g.key === 'moon').signName, sampleKundli.dasha.nakName);

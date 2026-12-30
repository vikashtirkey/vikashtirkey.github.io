/* ============================================================
   ui.js v11 - 30 Dec 2026, 15:57 IST - 12 jyotishi + 15 prarthna + kundli + live + call (VT Mati Cinema: sirf Hindi filmein, 24x7)
   ------------------------------------------------------------
   Ye file app ke built-in UI ko BADALTI nahi, sirf JODTI hai:
   - do naye section: "chaar jyotishi" aur "prarthna aur mantr"
   - Station Control, Radio, TV, baaki sab jaisa hai waisa hi rehta hai
   - kisi purane item ka naam nahi badalta, koi item hataya nahi jaata
   Kaam ka tareeka: sections array me apne section splice karke daalte hain
   (replace nahi), aur select/view/askSend ko wrap karte hain - andar se
   purana function hi chalta hai, sirf apne item ke liye ruk jaate hain.
   Kuch bhi fail ho to app apne built-in UI se chalta rahega.
   Badlav yahin karo - install ki zaroorat nahi.
   ============================================================ */

/* Radio Vikash - chaar jyotishi (remote UI patch)
   App is file ko har start par https://vikashtirkey.github.io/app/ui.js se padhta hai.
   File na mile ya fail ho to app apne built-in UI se chalta rahega - isliye sab kuch
   try/catch me hai aur koi purana kaam nahi hataaya jaata.
   v1 - 29 Dec 2026 - chaar jyotishi, sawaal ka jawab, prarthna. */
(function () {
  'use strict';
  var V = window.VikashPlayer || {};
  var MYV = 'v8';

  function speak(t) { try { if (V && V.speak) V.speak(String(t)); } catch (e) {} }
  function stopSay() { try { if (V && V.stopSpeak) V.stopSpeak(); } catch (e) {} }
  function say(t) { try { if (typeof announce === 'function') announce(String(t)); } catch (e) {} }
  function box(id) { try { if (typeof el === 'function') return el(id); } catch (e) {} return document.getElementById(id); }

  /* ---------- din ka beej: ek hi din, ek hi sawaal par ek hi jawab ---------- */
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function pick(arr, seed) { return arr[seed % arr.length]; }

/* ---- janm kundli ka ganit (client-side, bina server) ---- */
var RASHI = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
var NAK = ['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','अश्लेषा','मघा','पूर्वा फाल्गुनी','उत्तरा फाल्गुनी','हस्त','चित्रा','स्वाति','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वा भाद्रपद','उत्तरा भाद्रपद','रेवती'];
var DASHA = [['केतु',7],['शुक्र',20],['सूर्य',6],['चंद्र',10],['मंगल',7],['राहु',18],['गुरु',16],['शनि',19],['बुध',17]];
var DASHA_MEAN = {
  'केतु':'केतु अलग राह दिखाता है - मन में उलझन रहती है, पर अचानक रास्ता खुल जाता है।',
  'शुक्र':'शुक्र का समय सुख, रिश्तों और सजावट का है - खर्च भी बढ़ता है।',
  'सूर्य':'सूर्य का समय इज्जत और सरकारी काम के लिए अच्छा है - अहंकार से बचना।',
  'चंद्र':'चंद्र का समय मन और घर-परिवार का है - भावुक फैसले टालना।',
  'मंगल':'मंगल का समय हिम्मत और जमीन-मकान का है - जल्दबाजी में झगड़ा हो सकता है।',
  'राहु':'राहु का समय भागदौड़ और बदलाव का है - बड़ा फैसला सोच-समझकर करना।',
  'गुरु':'गुरु का समय बुद्धि, पढ़ाई और शुभ कामों का है - बड़ों की सलाह मानना फायदेमंद है।',
  'शनि':'शनि का समय मेहनत मांगता है - देरी होती है, पर जो बनता है पक्का बनता है।',
  'बुध':'बुध का समय कामकाज, पढ़ाई और सौदेबाजी का है - बोली में साफ़ रहना।'
};
function toJD(y, mo, d, h, mi) {
  var ms = Date.UTC(y, mo - 1, d, h, mi || 0);
  return ms / 86400000 + 2440587.5 - 5.5 / 24;   /* samay IST me maana gaya */
}
function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
function moonLong(jd) {
  var T = (jd - 2451545.0) / 36525.0;
  var Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - T * T * T * T / 65194000;
  var D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - T * T * T * T / 113065000;
  var M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000;
  var Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - T * T * T * T / 14712000;
  var F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000;
  var r = Math.PI / 180;
  var s = 0;
  s += 6288774 * Math.sin(Mp * r);
  s += 1274027 * Math.sin((2 * D - Mp) * r);
  s += 658314 * Math.sin(2 * D * r);
  s += 213618 * Math.sin(2 * Mp * r);
  s -= 185116 * Math.sin(M * r);
  s -= 114332 * Math.sin(2 * F * r);
  s += 58793 * Math.sin((2 * D - 2 * Mp) * r);
  s += 57066 * Math.sin((2 * D - M - Mp) * r);
  s += 53322 * Math.sin((2 * D + Mp) * r);
  s += 45758 * Math.sin((2 * D - M) * r);
  s -= 40923 * Math.sin((M - Mp) * r);
  s -= 34720 * Math.sin(D * r);
  s -= 30383 * Math.sin((M + Mp) * r);
  s += 15327 * Math.sin((2 * D - 2 * F) * r);
  s -= 12528 * Math.sin((Mp + 2 * F) * r);
  s += 10980 * Math.sin((Mp - 2 * F) * r);
  s += 10675 * Math.sin((4 * D - Mp) * r);
  s += 10034 * Math.sin(3 * Mp * r);
  s += 8548 * Math.sin((4 * D - 2 * Mp) * r);
  s -= 7888 * Math.sin((2 * D + M - Mp) * r);
  s -= 6766 * Math.sin((2 * D + M) * r);
  s -= 5163 * Math.sin((D - Mp) * r);
  s += 4987 * Math.sin((D + M) * r);
  s += 4036 * Math.sin((2 * D - M + Mp) * r);
  s += 3994 * Math.sin((2 * D + 2 * Mp) * r);
  s += 3861 * Math.sin(4 * D * r);
  s += 3665 * Math.sin((2 * D - 3 * Mp) * r);
  s -= 2689 * Math.sin((M - 2 * Mp) * r);
  s -= 2602 * Math.sin((2 * D - Mp + 2 * F) * r);
  s += 2390 * Math.sin((2 * D - M - 2 * Mp) * r);
  s += 2348 * Math.sin((D + Mp) * r);
  s += 2236 * Math.sin((2 * D - 2 * M) * r);
  s -= 2120 * Math.sin((M + 2 * Mp) * r);
  s -= 2069 * Math.sin(2 * M * r);
  s += 2048 * Math.sin((2 * D - 2 * M - Mp) * r);
  s -= 1773 * Math.sin((2 * D + Mp - 2 * F) * r);
  s -= 1595 * Math.sin((2 * D + 2 * F) * r);
  s += 1215 * Math.sin((4 * D - M - Mp) * r);
  s -= 1110 * Math.sin((2 * Mp + 2 * F) * r);
  s -= 892 * Math.sin((3 * D - Mp) * r);
  s -= 810 * Math.sin((2 * D + M + Mp) * r);
  s += 759 * Math.sin((4 * D - M - 2 * Mp) * r);
  s -= 713 * Math.sin(2 * M * r);
  s += 700 * Math.sin((2 * D + 2 * M - Mp) * r);
  s -= 651 * Math.sin((2 * D - M + 2 * F) * r);
  s += 628 * Math.sin((D + M + Mp) * r);
  s -= 584 * Math.sin((M - 2 * Mp - 2 * F) * r);
  s -= 583 * Math.sin((M + Mp - 2 * F) * r);
  s += 573 * Math.sin((2 * D - M - 2 * F) * r);
  s += 560 * Math.sin((2 * D - 2 * Mp + 2 * F) * r);
  return norm360(Lp + s / 1000000);
}
function sunLong(jd) {
  var T = (jd - 2451545.0) / 36525.0, r = Math.PI / 180;
  var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * r)
        + (0.019993 - 0.000101 * T) * Math.sin(2 * M * r)
        + 0.000289 * Math.sin(3 * M * r);
  return norm360(L0 + C);
}
function ayanamsa(jd) {
  var T = (jd - 2415020.0) / 36525.0;
  return 22.460148 + 1.396042 * T + 0.000080 * T * T;
}
function kundli(y, mo, d, h, mi) {
  var jd = toJD(y, mo, d, h, mi);
  var moon = norm360(moonLong(jd) - ayanamsa(jd));
  var sun = norm360(sunLong(jd) - ayanamsa(jd));
  var ri = Math.floor(moon / 30);
  var ni = Math.floor(moon / (360 / 27));
  var pada = Math.floor((moon % (360 / 27)) / (360 / 108)) + 1;
  var tithiNum = Math.floor(norm360(moon - sun) / 12) + 1;
  var paksha = tithiNum <= 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  var tnames = ['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पूर्णिमा','प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','अमावस्या'];
  var tithi = paksha + ' ' + tnames[tithiNum - 1];
  /* vimshottari: nakshatra ka swami */
  var lordIdx = ni % 9;
  var frac = (moon % (360 / 27)) / (360 / 27);
  var birth = { rashi: RASHI[ri], rashiIdx: ri, nak: NAK[ni], nakIdx: ni, pada: pada, tithi: tithi, moonLon: moon, jd: jd };
  var DASHA_NAMES = DASHA.map(function (x) { return x[0]; });
  var years = DASHA.map(function (x) { return x[1]; });
  var balYears = (1 - frac) * years[lordIdx];
  var nowJD = Date.now() / 86400000 + 2440587.5;
  var elapsed = nowJD - jd;
  var i = lordIdx, left = balYears * 365.25;
  while (elapsed > left) { elapsed -= left; i = (i + 1) % 9; left = years[i] * 365.25; }
  birth.dashaLord = DASHA_NAMES[i];
  birth.dashaLeftMonths = Math.max(1, Math.round((left - elapsed) / 30.4));
  birth.dashaMean = DASHA_MEAN[DASHA_NAMES[i]];
  return birth;
}


  /* ---------- janm kundli: profile ---------- */
  var PROFILE_KEY = 'jy4profile';
  var profile = null;
  try { var _pt = localStorage.getItem(PROFILE_KEY); if (_pt) profile = JSON.parse(_pt); } catch (e) { profile = null; }
  var profileStep = null, profileDraft = {}, pendingQ = null;

  function saveProfile(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) {} }
  function summaryText() {
    if (!profile || !profile.k) return '';
    var k = profile.k;
    return profile.name + ', तुम्हारी जन्म कुंडली: ' + k.rashi + ' राशि, ' + k.nak + ' नक्षत्र (चरण ' + k.pada + '), जन्म के समय ' + k.tithi + ' थी। अभी तुम पर ' + k.dashaLord + ' की महादशा चल रही है - ' + k.dashaLeftMonths + ' महीने बाकी। ' + k.dashaMean;
  }
  function dashaTimeLine() {
    if (!profile || !profile.k) return '';
    var m = profile.k.dashaLeftMonths;
    if (m >= 24) return 'यह दशा अगले लगभग ' + Math.round(m / 12) + ' साल चलेगी।';
    if (m >= 12) return 'यह दशा अगले एक-दो साल में बदलेगी।';
    return 'यह दशा अगले ' + m + ' महीने में बदलेगी।';
  }
  function devDigits(str) {
    return String(str || '').replace(/[०-९]/g, function (c) { return String('०१२३४५६७८९'.indexOf(c)); });
  }
  function parseDate(str) {
    var t = devDigits(str).replace(/[\/\.\-]/g, ' ').replace(/\s+/g, ' ').trim();
    var m = t.match(/^(\d{1,2}) (\d{1,2}) (\d{4})$/);
    if (m) { var d = +m[1], mo = +m[2], y = +m[3]; if (d >= 1 && d <= 31 && mo >= 1 && mo <= 12 && y >= 1900 && y <= 2026) return { y: y, mo: mo, d: d }; }
    m = t.match(/^(\d{4}) (\d{1,2}) (\d{1,2})$/);
    if (m) { var y2 = +m[1], mo2 = +m[2], d2 = +m[3]; if (d2 >= 1 && d2 <= 31 && mo2 >= 1 && mo2 <= 12 && y2 >= 1900 && y2 <= 2026) return { y: y2, mo: mo2, d: d2 }; }
    return null;
  }
  function parseTime(str) {
    var t = devDigits(str).trim();
    if (/^(pata nahi|pata nahin|nahi|nahin|नहीं|पता नहीं|skip|छोड़ो)$/i.test(t)) return { h: 12, mi: 0, guess: true };
    var m = t.match(/^(\d{1,2})(?::|\.|\s)?(\d{2})?$/);
    if (m) { var h = +m[1], mi = m[2] ? +m[2] : 0; if (h >= 0 && h <= 23 && mi >= 0 && mi <= 59) return { h: h, mi: mi }; }
    return null;
  }
  function kundliAsk(step) {
    profileStep = step;
    if (step === 'name') { showText('जन्म कुंडली - नाम', ''); say('अपना नाम बोलो या लिखो, फिर भेजो दबाओ।'); speak('अपना नाम बोलो या लिखो, फिर भेजो दबाओ।'); }
    if (step === 'dob') { showText('जन्म कुंडली - जन्म तारीख', ''); say('जन्म की तारीख लिखो - दिन, महीना, साल। जैसे 26 4 2004। फिर भेजो दबाओ।'); speak('जन्म की तारीख लिखो - दिन, महीना, साल। जैसे छब्बीस, चार, दो हज़ार चार। फिर भेजो दबाओ।'); }
    if (step === 'time') { showText('जन्म कुंडली - जन्म समय', ''); say('जन्म का समय चौबीस घंटे में लिखो - जैसे सुबह 6 बजे 06:00, दोपहर 2 बजे 14:00। पता न हो तो "पता नहीं" लिखो।'); speak('जन्म का समय लिखो, चौबीस घंटे में। सुबह छह बजे के लिए छह शून्य शून्य। पता न हो तो लिखो - पता नहीं।'); }
    if (step === 'place') { showText('जन्म कुंडली - जन्म जगह', ''); say('जन्म की जगह लिखो - जैसे दिल्ली, राँची, गुरुग्राम।'); speak('जन्म की जगह लिखो। जैसे दिल्ली, राँची, या गुरुग्राम।'); }
  }
  function profileAnswer(text) {
    var t = String(text || '').trim();
    if (profileStep === 'name') {
      if (t.length < 2) { say('नाम फिर से लिखो।'); speak('नाम फिर से लिखो।'); return; }
      profileDraft.name = t; kundliAsk('dob'); return;
    }
    if (profileStep === 'dob') {
      var d = parseDate(t);
      if (!d) { say('तारीख समझ नहीं आई। ऐसे लिखो - 26 4 2004।'); speak('तारीख समझ नहीं आई। दिन, महीना, साल - जैसे छब्बीस, चार, दो हज़ार चार।'); return; }
      profileDraft.dob = d; kundliAsk('time'); return;
    }
    if (profileStep === 'time') {
      var tm = parseTime(t);
      if (!tm) { say('समय समझ नहीं आया। 14:30 जैसा लिखो, या "पता नहीं"।'); speak('समय समझ नहीं आया। चौबीस घंटे में लिखो, जैसे चौदह तीस। या लिखो पता नहीं।'); return; }
      profileDraft.time = tm; kundliAsk('place'); return;
    }
    if (profileStep === 'place') {
      if (t.length < 2) { say('जगह का नाम लिखो।'); speak('जगह का नाम लिखो।'); return; }
      profileDraft.place = t;
      var dd = profileDraft.dob, tt = profileDraft.time;
      var k = kundli(dd.y, dd.mo, dd.d, tt.h, tt.mi);
      profile = { name: profileDraft.name, dob: dd.y + '-' + dd.mo + '-' + dd.d, time: tt.h + ':' + (tt.mi < 10 ? '0' + tt.mi : tt.mi), place: profileDraft.place, k: k };
      saveProfile(profile);
      profileStep = null;
      var sum = summaryText() + (tt.guess ? ' (समय पता नहीं था, इसलिए दोपहर 12 बजे मान लिया - राशि थोड़ी बदल सकती है।)' : '');
      showText('तुम्हारी जन्म कुंडली', sum);
      say('कुंडली बन गई। ' + sum);
      speak('कुंडली बन गई। ' + sum);
      rebuildKundliItems();
      return;
    }
  }
  function openKundli(edit) {
    setPanelLabels(false);
    if (profile && profile.k && !edit) {
      var sum = summaryText();
      showText('तुम्हारी जन्म कुंडली', sum);
      say('तुम्हारी कुंडली। ' + sum);
      speak(sum);
      return;
    }
    profileDraft = {};
    kundliAsk('name');
  }
  function rebuildKundliItems() {
    try {
      var items = JY_SECTION.groups[0].items;
      var keep = [];
      for (var i = 0; i < items.length; i++) if (String(items[i].kind).indexOf('jy4kundli') !== 0) keep.push(items[i]);
      JY_SECTION.groups[0].items = kundliItems().concat(keep);
      if (typeof buildHome === 'function') buildHome();
      if (typeof view === 'function' && typeof section !== 'undefined' && section === JY_SECTION) view(JY_SECTION, null);
    } catch (e) {}
  }
  function kundliItems() {
    if (profile && profile.k) {
      return [
        { name: profile.name + ' की कुंडली - ' + profile.k.rashi + ' राशि, ' + profile.k.nak + ' नक्षत्र', id: 'j4k1', kind: 'jy4kundli' },
        { name: 'जन्म कुंडली बदलो', id: 'j4k2', kind: 'jy4kundli', edit: true }
      ];
    }
    return [{ name: 'अपनी जन्म कुंडली भरो - नाम, तारीख, समय, जगह', id: 'j4k1', kind: 'jy4kundli', edit: true }];
  }

  /* ---------- chaar jyotishi ---------- */
  var JY = [
    {id:'raghunath', name:'पंडित रघुनाथ शास्त्री', spec:'शास्त्र और जीवन', topic:'general', hello:['बेटा, शास्त्र कहते हैं, ', 'जन्म-कुंडली और ग्रहों की चाल देखकर कहता हूँ, ', 'शास्त्र-वचन है, '], close:['ॐ शांति। भगवान सब अच्छा करें।', 'जय श्री राम। भगवान तुम्हारे साथ हैं।', 'ॐ शांति। कुंडली में शुभ फल लिखा है।']},
    {id:'meera', name:'ज्योतिषी मीरा देवी', spec:'परिवार और संतान', topic:'family', hello:['मन की बात सुनो बेटा, ', 'माँ भगवती के आगे दीया जलाकर देखा, ', 'तुम्हारी चिंता मैं समझती हूँ, '], close:['माँ भगवती तुम्हें खुश रखें। ॐ शांति।', 'जय माता दी। मन में डर मत रखना।', 'देवी तुम्हारी रक्षा करें, बेटा। ॐ शांति।']},
    {id:'bhairav', name:'बाबा भैरवनाथ', spec:'डर, नजर और रक्षा', topic:'fear', hello:['सुन ले, सीधी बात कहता हूँ, ', 'बाबा भैरव के आगे माथा टेककर बताता हूँ, ', 'लंबी बात नहीं, सीधा हिसाब, '], close:['बाबा भैरव तुम्हारी रक्षा करें। ॐ शांति।', 'डर मत। बाबा साथ हैं। ॐ शांति।', 'जय भैरव। रास्ता साफ़ होगा।']},
    {id:'vinod', name:'आचार्य विनोद जी', spec:'नौकरी और करियर', topic:'career', hello:['गणना के हिसाब से देखा तो, ', 'तिथि, ग्रह और राशि मिलाकर, ', 'घड़ी और ग्रह मिलाकर हिसाब लगाया, '], close:['ग्रह-दोष शांत हों, यही कामना है। ॐ शांति।', 'हिसाब साफ़ है, घबराने की बात नहीं। ॐ शांति।', 'समय अनुकूल है। ॐ शांति।']},
    {id:'shyam', name:'पंडित श्यामसुंदर त्रिपाठी', spec:'रिश्ते और विवाह', topic:'marriage', hello:['आओ बेटा, बैठो। ', 'पंचांग खोलकर देखा, ', 'गाँव-देहात के हिसाब से कहूँ तो, '], close:['जय श्री राम। घर में खुशियाँ रहें।', 'भोलेनाथ सब ठीक करें। ॐ शांति।', 'आशीर्वाद है, डर मत रखना।']},
    {id:'rukmini', name:'ज्योतिषी रुक्मिणी बाई', spec:'घर और जमीन', topic:'home', hello:['बेटा, ज़रा ध्यान से सुनो, ', 'मैं गाँव-घर की बात समझती हूँ, ', 'यह चूल्हे-चौके की बात नहीं, धरती की बात है, '], close:['जय माता दी। घर में सुख रहे।', 'माँ लक्ष्मी कृपा करें। ॐ शांति।', 'अपना ध्यान रखना, बेटा।']},
    {id:'deenanath', name:'पंडित दीनानाथ मिश्रा', spec:'कोर्ट और मुकदमा', topic:'legal', hello:['सुनो, यह विषय गंभीर है, ', 'कागज-पत्तर देखकर कहता हूँ, ', 'धर्म-अधर्म की बात कहता हूँ, '], close:['ईश्वर न्याय करेंगे। ॐ शांति।', 'सच्चाई के साथ रहो, जीत तुम्हारी होगी।', 'ॐ शांति। हिम्मत मत हारो।']},
    {id:'anandi', name:'साध्वी आनंदी माँ', spec:'आस्था और भक्ति', topic:'general', hello:['बेटा, मन को शांत करो, ', 'भगवान सब देख रहे हैं, ', 'प्रेम से कहती हूँ, '], close:['ॐ शांति। भगवान तुम्हारे साथ हैं।', 'हरि ॐ। मन में विश्वास रखो।', 'माँ की कृपा बनी रहे। ॐ शांति।']},
    {id:'chandrabhan', name:'ज्योतिषी चंद्रभान पांडे', spec:'पैसा और कारोबार', topic:'money', hello:['अरे सुनो भाई, हँसते-हँसते बताता हूँ, ', 'ग्रह-नक्षत्र मिलाकर देखा, और बात साफ़ है, ', 'रुपये-पैसे का हिसाब मैं ठीक लगाता हूँ, '], close:['लक्ष्मी जी कृपा करें। ॐ शांति।', 'मुस्कुराते रहो भाई, सब ठीक होगा।', 'जय श्री कृष्ण। घबराओ मत।']},
    {id:'rahimuddin', name:'हकीम बाबा रहीमुद्दीन', spec:'सेहत और इलाज', topic:'health', hello:['बेटा, शरीर की बात पहले, ', 'नाड़ी-चाल देखकर कहता हूँ, ', 'सेहत का हिसाब ग्रहों से भी जुड़ा है, '], close:['खुदा तुम्हें सेहत दे। ॐ शांति।', 'अपना ख्याल रखना। दुआ है।', 'सुबह की धूप लो, अच्छा रहेगा।']},
    {id:'kamla', name:'ज्योतिषी कमला देवी', spec:'पढ़ाई और परीक्षा', topic:'study', hello:['बेटा, किताबें खोलो, ', 'पढ़ाई के ग्रह देखकर कहती हूँ, ', 'मेहनत का फल ज़रूर मिलता है, '], close:['माँ सरस्वती कृपा करें। ॐ शांति।', 'मन लगाकर पढ़ना। आशीर्वाद है।', 'जय माता दी। अच्छा होगा।']},
    {id:'brahmanand', name:'पंडित ब्रह्मानंद तिवारी', spec:'सफर और विदेश', topic:'travel', hello:['बेटा, दूर की बात सुनो, ', 'राह देखकर कहता हूँ, ', 'नक्शा और ग्रह दोनों मिलाकर, '], close:['यात्रा शुभ हो। ॐ शांति।', 'भगवान राह दे। हिम्मत रखो।', 'सफर में ध्यान रखना। ॐ शांति।']}
  ];
  function jyById(id) { for (var i = 0; i < JY.length; i++) if (JY[i].id === id) return JY[i]; return null; }

  /* ---------- vishay ke hisaab se jawab ---------- */
  var TOPICS = [
    { id: 'health', words: ['सेहत', 'स्वास्थ्य', 'बीमार', 'दर्द', 'इलाज', 'दवा', 'ऑपरेशन', 'अस्पताल', 'तबीयत', 'health', 'bimar', 'dard', 'ilaj'],
      lines: ['सेहत की चिंता धीरे-धीरे कम होगी। शरीर को आराम और सही खाना दो।',
              'कमजोरी और थकान का दौर है, पर यह टलने वाला है। पानी और नींद पूरी रखो।',
              'तबीयत में सुधार के योग हैं। मन शांत रखो, घबराहट से बात बिगड़ती है।'],
      care: 'यह बात आस्था की है। तबीयत ठीक न लगे तो डॉक्टर से जाँच ज़रूर कराना और दवा अपने मन से बंद मत करना।' },
    { id: 'money', words: ['पैसा', 'पैसे', 'धन', 'रुपये', 'रुपया', 'कर्ज', 'कर्ज़', 'लोन', 'आमदनी', 'कमाई', 'व्यापार', 'कारोबार', 'नफा', 'मुनाफा', 'money', 'paisa', 'loan', 'karz', 'business'],
      lines: ['धन के मामले में अभी हाथ तंग रहेगा, पर रास्ता बन रहा है।',
              'कर्ज या खर्च का बोझ अगले महीने तक हल्का होगा।',
              'आमदनी का एक नया रास्ता खुल सकता है। सोच-समझकर कदम रखना।',
              'जो पैसा अटका है, उसके लौटने के योग बन रहे हैं।'],
      care: 'उधार देने से पहले दो बार सोचना, और बड़ा निवेश किसी समझदार आदमी से पूछकर ही करना।' },
    { id: 'marriage', words: ['शादी', 'विवाह', 'रिश्ता', 'लड़की', 'लड़का', 'प्रेम', 'प्यार', 'मंगेतर', 'जीवनसाथी', 'shaadi', 'shadi', 'marriage', 'pyar', 'prem', 'rishta'],
      lines: ['रिश्ते के मामले में समय अनुकूल हो रहा है। बात आगे बढ़ेगी।',
              'जिस बात का इंतज़ार है, उसकी खबर जल्दी आने के योग हैं।',
              'घर में शादी की बात चलेगी और मन भी मानेगा।',
              'दिल की बात कहने का समय अच्छा है। झिझक मत रखना।'],
      care: 'रिश्ता जल्दबाजी में नहीं, समझकर और अपनों से बात करके तय करना।' },
    { id: 'career', words: ['नौकरी', 'जॉब', 'काम', 'करियर', 'इंटरव्यू', 'प्रमोशन', 'भर्ती', 'नियुक्ति', 'सिलेक्शन', 'ऑफिस', 'job', 'naukri', 'kaam', 'career', 'interview', 'selection'],
      lines: ['काम के क्षेत्र में मेहनत रंग लाने वाली है। जो अटका है, वह खुलेगा।',
              'नौकरी की राह में जो रुकावट थी, वह हट रही है। अच्छी खबर मिल सकती है।',
              'मेहनत तुम्हारी कम नहीं है। मौका एक बार और आएगा, तब देर मत करना।',
              'ऑफिस में तुम्हारा काम पहचाना जाएगा। किसी बड़े की नजर तुम पर है।'],
      care: 'जल्दबाजी में कोई कागज बिना पढ़े हस्ताक्षर मत करना।' },
    { id: 'study', words: ['पढ़ाई', 'पढ़', 'परीक्षा', 'एग्जाम', 'रिजल्ट', 'दाखिला', 'स्कॉलरशिप', 'कोर्स', 'exam', 'result', 'padhai', 'pariksha', 'admission'],
      lines: ['पढ़ाई में मेहनत का फल मिलेगा। परीक्षा में अच्छा परिणाम आने के योग हैं।',
              'जो कोशिश अधूरी छूट गई थी, उसे पूरा करने का समय है।',
              'दिमाग अब पहले से साफ़ चलेगा। जो पढ़ोगे, याद रहेगा।'],
      care: 'समय बाँटकर पढ़ो, रटने से ज्यादा समझने पर ध्यान दो।' },
    { id: 'travel', words: ['यात्रा', 'सफर', 'सफ़र', 'विदेश', 'टिकट', 'तीर्थ', 'घूमना', 'travel', 'safar', 'yatra', 'foreign'],
      lines: ['यात्रा का योग बन रहा है। रास्ता सीधा रहेगा।',
              'बाहर जाने की बात बनेगी। टिकट और कागज पहले जाँच लेना।',
              'एक सफर की तैयारी पूरी होगी। मन प्रसन्न रहेगा।'],
      care: 'सफर में कागज और दवा साथ रखना, और किसी से पैसा-पत्तर सँभालकर रखना।' },
    { id: 'home', words: ['घर', 'मकान', 'जमीन', 'प्लॉट', 'प्रॉपर्टी', 'किराया', 'निर्माण', 'ghar', 'makan', 'jameen', 'plot', 'property'],
      lines: ['घर और जमीन के मामले में अच्छी खबर आ सकती है।',
              'मकान या जगह को लेकर जो अटका है, वह आगे बढ़ेगा।',
              'घर में सुख-शांति के योग हैं। किसी पुरानी बात का बोझ हटेगा।'],
      care: 'जमीन-मकान के कागज ध्यान से पढ़कर ही हस्ताक्षर करना।' },
    { id: 'family', words: ['संतान', 'बच्चा', 'बच्चे', 'परिवार', 'माता', 'पिता', 'भाई', 'बहन', 'माँ', 'मां', 'family', 'bachcha', 'santan'],
      lines: ['परिवार में सुख-शांति के योग हैं। किसी की चिंता दूर होगी।',
              'अपनों से जुड़ी अच्छी खबर आ सकती है।',
              'घर का माहौल हल्का होगा। पुरानी नाराजगी मिटेगी।'],
      care: 'अपनों से बात करके मन की बात रखना, चुप रहना बात बढ़ा देता है।' },
    { id: 'legal', words: ['कोर्ट', 'मुकदमा', 'केस', 'पुलिस', 'वकील', 'फरियाद', 'court', 'case', 'mukadma', 'vakil'],
      lines: ['विवाद का मामला धीरे-धीरे तुम्हारे पक्ष में झुकेगा।',
              'जो कागज अटका था, वह आगे बढ़ेगा। धैर्य रखना।'],
      care: 'कानूनी मामले में वकील की सलाह से ही कागज पर हस्ताक्षर करना, और कोई झूठा वादा मत करना।' },
    { id: 'fear', words: ['डर', 'भूत', 'नजर', 'नज़र', 'जादू', 'तंत्र', 'सपना', 'सपने', 'बुरा', 'dar', 'bhoot', 'nazar', 'sapna'],
      lines: ['मन में जो डर बैठा है, वह असली नहीं, मन का भ्रम है। भगवान का नाम लो, मन हल्का होगा।',
              'नजर-डर जैसी बात मन की कमजोरी है। श्रद्धा से बड़ी कोई रक्षा नहीं।',
              'रात की बेचैनी धीरे-धीरे जाएगी। घर में दीया जलाओ और हनुमान जी का नाम लो।'],
      care: 'किसी तांत्रिक या ज्योतिष के डर में आकर पैसा मत देना, और डर बढ़े तो किसी अपने या डॉक्टर से बात करना।' }
  ];

  var TIME = ['आज से अगले दस-पंद्रह दिन अच्छे हैं।', 'आने वाले एक महीने में बात बनेगी।',
    'शुक्रवार या सोमवार का दिन खास रहेगा।', 'अगले सप्ताह के बाद रास्ता साफ़ दिखेगा।',
    'तीन-चार दिन धैर्य रखो, फिर खबर आएगी।', 'पूर्णिमा के आसपास का समय शुभ है।'];
  var UPAY = ['रोज़ सुबह थोड़ा जल मंदिर में चढ़ाओ और एक दीया जलाओ।',
    'हनुमान चालीसा पढ़ो या सुनो, मन को बल मिलेगा।',
    'शनिवार को किसी ज़रूरतमंद को भोजन या अनाज देना।',
    'सुबह सूर्य को जल देकर ॐ सूर्याय नमः जपना।',
    'घर में देसी घी का दीया जलाओ और अपने इष्ट का नाम लो।',
    'माँ दुर्गा के आगे लाल फूल या चुनरी चढ़ाओ।'];
  var GENERAL = ['जो सोच रखा है, उसके लिए समय अनुकूल हो रहा है। थोड़ा धैर्य रखो।',
    'आने वाले दिन तुम्हारे पक्ष में हैं। मन में साफ़ रखो।',
    'रुका हुआ काम अब आगे बढ़ेगा। घबराने की बात नहीं है।',
    'रास्ता धीरे-धीरे खुलेगा। जो मेहनत कर रहे हो, वह बेकार नहीं जाएगी।',
    'ऊपर वाला सब ठीक करेगा। बस मन में विश्वास रखो।'];
  var DISCLAIMER = 'यह आस्था और मनोरंजन के लिए है, सच्ची भविष्यवाणी नहीं।';

  function topicOf(q) {
    var s = String(q || '').toLowerCase(), i, j;
    for (i = 0; i < TOPICS.length; i++) {
      for (j = 0; j < TOPICS[i].words.length; j++) if (s.indexOf(TOPICS[i].words[j]) >= 0) return TOPICS[i];
    }
    return null;
  }

  function answerFor(q, jy, short) {
    var seed = hash(q + '|' + jy.id + '|' + dayKey());
    var t = topicOf(q);
    var parts = [];
    var nm = (profile && profile.name) ? profile.name + ', ' : '';
    parts.push(nm + pick(jy.hello, seed));
    if (!short && profile && profile.k) {
      parts.push('तुम ' + profile.k.rashi + ' राशि के हो और अभी तुम पर ' + profile.k.dashaLord + ' की महादशा है।');
    }
    parts.push(t ? pick(t.lines, seed >>> 3) : pick(GENERAL, seed >>> 3));
    if (!short) {
      if (profile && profile.k) { parts.push(profile.k.dashaMean); parts.push(dashaTimeLine()); }
      else { parts.push(pick(TIME, seed >>> 5)); }
      parts.push(pick(UPAY, seed >>> 7));
      if (t && t.care) parts.push(t.care);
    }
    parts.push(pick(jy.close, seed >>> 9));
    if (!short) parts.push(DISCLAIMER);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }


  /* ---------- live jyotishi: 30-45 second ka seedha jawab ---------- */
  var TIME_SHORT = ['अगले दस-पंद्रह दिन अच्छे हैं।', 'एक महीने के अंदर बात बनेगी।', 'अगले हफ्ते से रास्ता साफ़ होगा।', 'तीन-चार दिन में खबर आएगी।', 'पूर्णिमा के बाद राहत मिलेगी।'];
  function listenerName(q) {
    var t = String(q || '');
    var m = t.match(/(?:naam|नाम)\s+([^\s,।\.]{2,20})/i);
    if (m) return m[1];
    m = t.match(/मैं\s+([^\s,।\.]{2,20})\s+(?:हूँ|हूं|बोल)/);
    if (m) return m[1];
    return '';
  }
  function liveAnswer(q) {
    var seed = hash(q + '|live|' + dayKey());
    var nm = listenerName(q);
    var jy = JY[seed % JY.length];
    var t = topicOf(q);
    var parts = [];
    if (nm) parts.push(nm + ' जी, ');
    else if (profile && profile.name) parts.push(profile.name + ', ');
    parts.push(jy.name + ' कहते हैं: ');
    if (!nm && profile && profile.k) parts.push('तुम ' + profile.k.rashi + ' राशि के हो।');
    parts.push(t ? pick(t.lines, seed >>> 3) : pick(GENERAL, seed >>> 3));
    parts.push(pick(TIME_SHORT, seed >>> 5));
    parts.push(pick(UPAY, seed >>> 7));
    parts.push(pick(jy.close, seed >>> 9));
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }
  function setPanelLabels(live) {
    try {
      var a = box('askListen'), b = box('askStop'), c = box('askGo'), d = box('askClose'), e = box('askInput');
      if (a) a.textContent = live ? 'फिर सुनो' : 'Play answer';
      if (b) b.textContent = live ? 'रुको' : 'Stop';
      if (c) c.textContent = live ? 'जवाब दो' : 'Send';
      if (d) d.textContent = live ? 'बंद' : 'Close';
      if (e) e.setAttribute('aria-label', live ? 'लिस्टनर का सवाल' : 'Your question');
      var lbl = document.querySelector('label[for="askInput"]');
      if (lbl) lbl.textContent = live ? 'लिस्टनर का सवाल - लिखो या माइक से बोलो' : 'Your question';
    } catch (e2) {}
  }
  function openLive() {
    current = 'live'; returnTo = LIVE_SECTION;
    showText('लाइव ज्योतिषी', '');
    setPanelLabels(true);
    var msg = 'लाइव ज्योतिषी। लिस्टनर का सवाल लिखो या बोलकर भरो, फिर जवाब दो दबाओ। जवाब छोटा और सीधा आएगा, ऑन एयर बोलने लायक।';
    say(msg); speak(msg);
    setTimeout(function () { var i = box('askInput'); if (i) { try { i.focus(); } catch (e) {} } }, 300);
  }
  function chatNotice() {
    callMode = null; returnTo = LIVE_SECTION;
    var t = 'चैट के लिए पहले सर्वर जोड़ना है। अभी सीधे चैट नहीं हो सकती। तब तक लिस्टनर का सवाल "लाइव ज्योतिषी" में लिखकर जवाब दे सकते हो, या ऑडियो-वीडियो कॉल से बात कर सकते हो।';
    showText('चैट', t);
    say('चैट के लिए पहले सर्वर जोड़ना है। अभी सीधे चैट नहीं हो सकती।');
    speak(t);
  }
  /* ---------- call: jitsi room, bina account ---------- */
  var callMode = null;
  function slug(x) {
    var t = String(x || '').trim().toLowerCase();
    var ascii = t.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (ascii.length >= 2) return ascii.slice(0, 24);
    if (t) return 'l' + hash(t).toString(36).slice(0, 6);
    return '';
  }
  function roomFor(name, mode) {
    var sl = slug(name);
    return sl ? ('RadioVikash-' + sl) : 'RadioVikash';
  }
  function openOutside(url) {
    var ok = false;
    try { if (V && V.openUrl) { V.openUrl(url); ok = true; } } catch (e) {}
    try { var w = window.open(url, '_blank'); if (w) ok = true; } catch (e2) {}
    return ok;
  }
  function startCall(mode) {
    callMode = mode; returnTo = LIVE_SECTION;
    var msg = (mode === 'audio' ? 'ऑडियो कॉल। ' : 'वीडियो कॉल। ') +
      'लिस्टनर का नाम या मोबाइल नंबर लिखो, फिर भेजो दबाओ। उसी के नाम से अलग कमरा बनेगा। खाली छोड़ दो तो सीधा कमरा खुलेगा।';
    showText(mode === 'audio' ? 'ऑडियो कॉल' : 'वीडियो कॉल', '');
    say(msg); speak(msg);
    setTimeout(function () { var i = box('askInput'); if (i) { try { i.focus(); } catch (e) {} } }, 300);
  }
  function doCall(name, mode) {
    var room = roomFor(name, mode);
    var url = 'https://meet.jit.si/' + room;
    var opened = openOutside(url);
    var txt = (mode === 'audio' ? 'ऑडियो कॉल' : 'वीडियो कॉल') + ' का कमरा: ' + room + '\n' + url + '\n' +
      (opened ? 'कमरा Chrome में खुल रहा है। पहली बार Chrome माइक और कैमरा की अनुमति मांगेगा - Allow दबाओ।' :
        'Chrome नहीं खुला तो यह लिंक कॉपी करके Chrome में खोलो।');
    var ab = box('askAnswer');
    if (ab) ab.textContent = txt;
    say(opened ? 'कमरा खुल रहा है।' : 'लिंक स्क्रीन पर है।');
    speak((mode === 'audio' ? 'ऑडियो कॉल' : 'वीडियो कॉल') + ' का कमरा तैयार है। ' + (opened ? 'Chrome में खुल रहा है।' : 'लिंक स्क्रीन पर है।'));
    callMode = null;
  }
  var LIVE_SECTION = { name: 'लाइव ज्योतिषी', jy4: true, groups: [{ name: 'लाइव में सवाल', items: [
    { name: 'लिस्टनर का सवाल पूछो - तुरंत जवाब', id: 'jl1', kind: 'jy4live' },
    { name: 'ऑडियो कॉल - लिस्टनर से बात करो', id: 'jl2', kind: 'jy4call', mode: 'audio' },
    { name: 'वीडियो कॉल - लिस्टनर से बात करो', id: 'jl3', kind: 'jy4call', mode: 'video' },
    { name: 'चैट - अभी सर्वर जोड़ना बाकी है', id: 'jl4', kind: 'jy4chat' }
  ] }] };

  /* ---------- prarthna ---------- */
  var MANTRAS = [
    { name: 'गणेश वंदना', intro: 'पहले गणपति को याद करो, बेटा।',
      text: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥ ॐ गं गणपतये नमः।' },
    { name: 'गायत्री मंत्र', intro: 'यह सबसे पवित्र मंत्र है। धीरे-धीरे साथ बोलो।',
      text: 'ॐ भूर्भुवः स्वः। तत्सवितुर्वरेण्यं। भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात्॥' },
    { name: 'महामृत्युंजय मंत्र', intro: 'डर और बीमारी के समय यह मंत्र शांति देता है।',
      text: 'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान् मृत्योर्मुक्षीय माऽमृतात्॥' },
    { name: 'हनुमान मंत्र', intro: 'बजरंगबली का नाम लो, मन में बल आएगा।',
      text: 'ॐ हं हनुमते रुद्रात्मकाय हुं फट्। बुद्धिर्बलं यशो धैर्यं निर्भयत्वमरोगता। अजाड्यं वाक्पटुत्वं च हनुमत्स्मरणाद् भवेत्॥' },
    { name: 'दुर्गा मंत्र', intro: 'माँ दुर्गा का यह मंत्र रक्षा करता है।',
      text: 'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे। सर्वमंगल मांगल्ये शिवे सर्वार्थसाधिके। शरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥' },
    { name: 'शिव मंत्र', intro: 'शिव जी का नाम लो, मन शांत होगा।',
      text: 'ॐ नमः शिवाय। कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम्। सदा वसन्तं हृदयारविन्दे भवं भवानी सहितं नमामि॥' },
    { name: 'सरस्वती मंत्र', intro: 'पढ़ाई और बुद्धि के लिए यह मंत्र है।',
      text: 'ॐ ऐं सरस्वत्यै नमः। या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता। या वीणावरदण्डमण्डितकरा या श्वेतपद्मासना॥' },
    { name: 'आरती ॐ जय जगदीश हरे', intro: 'आरती सुनो और साथ में बोलो।',
      text: 'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे। भक्त जनों के संकट, क्षण में दूर करे॥ ॐ जय जगदीश हरे। जो ध्यावे फल पावे, दुख बिनसे मन का। स्वामी दुख बिनसे मन का। सुख सम्पति घर आवे, कष्ट मिटे तन का॥ ॐ जय जगदीश हरे।' },
    { name: 'शांति मंत्र', intro: 'अंत में शांति की प्रार्थना करो।',
      text: 'सर्वे भवन्तु सुखिनः, सर्वे सन्तु निरामयाः। सर्वे भद्राणि पश्यन्तु, मा कश्चिद् दुःखभाग्भवेत्॥ ॐ शांति शांति शांति॥' }
,
    {name:'गुरु वंदना', intro:'गुरु जी को याद करो।', text:'गुरुर्ब्रह्मा गुरुर्विष्णुः गुरुर्देवो महेश्वरः। गुरुः साक्षात् परब्रह्म तस्मै श्री गुरवे नमः॥'},
    {name:'हनुमान चालीसा दोहा', intro:'हनुमान जी का दोहा सुनो।', text:'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार। बल बुधि बिद्या देहु मोहिं, हरहु कलेस बिकार॥'},
    {name:'दुर्गा आरती', intro:'माँ की आरती सुनो।', text:'जय अम्बे गौरी, मैया जय श्यामा गौरी। तुमको निशिदिन ध्यावत, हरि ब्रह्मा शिवरी॥'},
    {name:'शिव आरती', intro:'शिव जी की आरती सुनो।', text:'ॐ जय शिव ओंकारा, स्वामी जय शिव ओंकारा। ब्रह्मा विष्णु सदाशिव, अर्द्धांगी धारा॥'},
    {name:'क्षमा प्रार्थना', intro:'भगवान से क्षमा माँगो।', text:'अपराध सहस्राणि क्रियन्तेऽहर्निशं मया। दासोऽयमिति मां मत्वा क्षमस्व परमेश्वर॥'},
    {name:'त्वमेव माता', intro:'यह प्रार्थना सबसे प्यारी है।', text:'त्वमेव माता च पिता त्वमेव, त्वमेव बन्धुश्च सखा त्वमेव। त्वमेव विद्या द्रविणं त्वमेव, त्वमेव सर्वं मम देव देव॥'}
  ];

  /* ---------- app ke panels ---------- */
  function panelOpen() {
    var ap = box('askPanel'), it = box('items');
    if (!ap) return false;
    ap.hidden = false;
    if (it) it.hidden = true;
    ['gameScreen', 'controls', 'liveControls', 'songControls', 'jyControls'].forEach(function (id) {
      var n = box(id); if (n) n.hidden = true;
    });
    return true;
  }
  function showText(titleText, body) {
    if (!panelOpen()) return;
    jy4PanelOpen = true;
    var t = box('title'), a = box('askAnswer'), i = box('askInput');
    if (t) t.textContent = titleText || '';
    if (a) a.textContent = body || '';
    if (i) i.value = '';
  }

  var current = null; /* kaun jyotishi abhi baat kar raha hai */
  var returnTo = null;
  var jy4PanelOpen = false;

  function openAskFor(id) {
    current = id; returnTo = JY_SECTION; setPanelLabels(false);
    var jy = jyById(id);
    var name = jy ? jy.name : 'चारों ज्योतिषी';
    showText(name, '');
    say(name + ' तैयार हैं। अपना सवाल लिखो, फिर भेजो बटन दबाओ। नीचे की आवाज़ वाले बटन से बोलकर भी पूछ सकते हो।');
    setTimeout(function () { var i = box('askInput'); if (i) { try { i.focus(); } catch (e) {} } }, 300);
  }

  function openMantra(idx) {
    var m = MANTRAS[idx];
    if (!m) return;
    current = null; returnTo = PRARTHNA_SECTION; setPanelLabels(false);
    showText(m.name, m.text);
    say(m.intro + ' ' + m.name + ' सुनो।');
    speak(m.text);
  }

  function allFourPray() {
    current = null; returnTo = PRARTHNA_SECTION;
    var text = 'सब ज्योतिषी मिलकर प्रार्थना करते हैं। ' +
      'शास्त्री जी कहते हैं: हे गणेश, विघ्न हरो, बुद्धि दो। ' +
      'मीरा देवी कहती हैं: हे माँ दुर्गा, अपने बच्चों पर कृपा रखो। ' +
      'बाबा भैरवनाथ कहते हैं: हे भैरव बाबा, रक्षा करो, डर मिटाओ। ' +
      'साध्वी आनंदी माँ कहती हैं: हे ईश्वर, सबके मन में शांति रखो। ' +
      'बारहों ज्योतिषी मिलकर कहते हैं: ॐ शांति, शांति, शांति।';
    showText('सब ज्योतिषियों की प्रार्थना', text);
    say('सब ज्योतिषी प्रार्थना कर रहे हैं।');
    speak(text);
  }

  /* ---------- section banane ka kaam ---------- */
  var JY_SECTION = { name: 'चार ज्योतिषी', jy4: true, groups: [{ name: 'ज्योतिषी चुनो', items: [] }] };
  var PRARTHNA_SECTION = { name: 'प्रार्थना और मंत्र', jy4: true, groups: [{ name: 'मंत्र चुनो', items: [] }] };

  var PERSONA_ITEMS = [
    { name: 'पंडित रघुनाथ शास्त्री - शास्त्र और जीवन', id: 'j4_raghunath', kind: 'jy4ask', who: 'raghunath' },
    { name: 'ज्योतिषी मीरा देवी - परिवार और संतान', id: 'j4_meera', kind: 'jy4ask', who: 'meera' },
    { name: 'बाबा भैरवनाथ - डर, नजर और रक्षा', id: 'j4_bhairav', kind: 'jy4ask', who: 'bhairav' },
    { name: 'आचार्य विनोद जी - नौकरी और करियर', id: 'j4_vinod', kind: 'jy4ask', who: 'vinod' },
    { name: 'पंडित श्यामसुंदर त्रिपाठी - रिश्ते और विवाह', id: 'j4_shyam', kind: 'jy4ask', who: 'shyam' },
    { name: 'ज्योतिषी रुक्मिणी बाई - घर और जमीन', id: 'j4_rukmini', kind: 'jy4ask', who: 'rukmini' },
    { name: 'पंडित दीनानाथ मिश्रा - कोर्ट और मुकदमा', id: 'j4_deenanath', kind: 'jy4ask', who: 'deenanath' },
    { name: 'साध्वी आनंदी माँ - आस्था और भक्ति', id: 'j4_anandi', kind: 'jy4ask', who: 'anandi' },
    { name: 'ज्योतिषी चंद्रभान पांडे - पैसा और कारोबार', id: 'j4_chandrabhan', kind: 'jy4ask', who: 'chandrabhan' },
    { name: 'हकीम बाबा रहीमुद्दीन - सेहत और इलाज', id: 'j4_rahimuddin', kind: 'jy4ask', who: 'rahimuddin' },
    { name: 'ज्योतिषी कमला देवी - पढ़ाई और परीक्षा', id: 'j4_kamla', kind: 'jy4ask', who: 'kamla' },
    { name: 'पंडित ब्रह्मानंद तिवारी - सफर और विदेश', id: 'j4_brahmanand', kind: 'jy4ask', who: 'brahmanand' },
    { name: 'सब ज्योतिषियों से पूछो', id: 'j4all', kind: 'jy4ask', who: 'all' },
    { name: 'प्रार्थना और मंत्र', id: 'j4f', kind: 'jy4pray' },
    { name: 'यह नया हिस्सा कैसे चलता है', id: 'j4g', kind: 'jy4help' }
  ];
  JY_SECTION.groups[0].items = kundliItems().concat(PERSONA_ITEMS);

  var prayItems = MANTRAS.map(function (m, i) {
    return { name: m.name, id: 'jm' + i, kind: 'jy4mantra', at: i };
  });
  prayItems.push({ name: 'सब ज्योतिषियों की प्रार्थना', id: 'jmall', kind: 'jy4allpray' });
  PRARTHNA_SECTION.groups[0].items = prayItems;

  function insertSections(arr) {
    if (!Array.isArray(arr)) return arr;
    var i, at = -1;
    var mine = ['चार ज्योतिषी', 'प्रार्थना और मंत्र', 'लाइव ज्योतिषी'];
    for (i = arr.length - 1; i >= 0; i--) {
      if (!arr[i]) continue;
      if (arr[i] === JY_SECTION || arr[i] === PRARTHNA_SECTION || arr[i] === LIVE_SECTION || mine.indexOf(arr[i].name) >= 0) arr.splice(i, 1);
    }
    for (i = 0; i < arr.length; i++) if (arr[i] && arr[i].name === 'Rashifal') at = i;
    if (at < 0) for (i = 0; i < arr.length; i++) if (arr[i] && arr[i].name === 'Panchang') at = i;
    if (at < 0) at = arr.length - 1;
    arr.splice(at + 1, 0, JY_SECTION, PRARTHNA_SECTION);
    arr.splice(0, 0, LIVE_SECTION);
    return arr;
  }

  try {
    if (typeof arrange === 'function' && arrange.jyWrappedBy !== MYV) {
      var origArrange = arrange;
      var wrapped = function (l) { return insertSections(origArrange(l)); };
      wrapped.jyWrappedBy = MYV;
      window.arrange = wrapped;
    }
  } catch (e) {}
  try { if (typeof sections !== 'undefined' && Array.isArray(sections)) { insertSections(sections); if (typeof buildHome === 'function') buildHome(); } } catch (e) {}

  /* ---------- seedha button hook (agar app ka select badalna kaam na kare) ---------- */
  function itemByName(name) {
    var all = JY_SECTION.groups[0].items.concat(PRARTHNA_SECTION.groups[0].items).concat(LIVE_SECTION.groups[0].items);
    for (var i = 0; i < all.length; i++) if (all[i].name === name) return all[i];
    return null;
  }
  function handleItem(it) {
    if (!it) return false;
    if (it.kind === 'jy4live') { openLive(); return true; }
    if (it.kind === 'jy4call') { startCall(it.mode); return true; }
    if (it.kind === 'jy4chat') { chatNotice(); return true; }
    if (it.kind === 'jy4kundli') { openKundli(!!it.edit); return true; }
    if (it.kind === 'jy4ask') { openAskFor(it.who); return true; }
    if (it.kind === 'jy4pray') { current = null; if (typeof view === 'function') view(PRARTHNA_SECTION, null); say('प्रार्थना और मंत्र। जो सुनना हो, उस पर दो बार टैप करो।'); return true; }
    if (it.kind === 'jy4mantra') { openMantra(it.at); return true; }
    if (it.kind === 'jy4allpray') { allFourPray(); return true; }
    if (it.kind === 'jy4help') {
      var h = 'चार ज्योतिषी नया हिस्सा है। पहले एक ज्योतिषी चुनो, फिर अपना सवाल लिखो या बोलकर पूछो और भेजो दबाओ। जवाब अपने आप बोला जाएगा। दोबारा सुनने के लिए जवाब सुनो बटन दबाओ। प्रार्थना और मंत्र में हर मंत्र और आरती है। जवाब आस्था और मनोरंजन के लिए हैं, असली भविष्यवाणी नहीं।';
      returnTo = JY_SECTION;
      showText('चार ज्योतिषी - मदद', h);
      say('चार ज्योतिषी। पहले ज्योतिषी चुनो, फिर सवाल पूछो। जवाब अपने आप बोला जाएगा।');
      speak(h);
      return true;
    }
    return false;
  }
  function hookButtons() {
    try {
      var it = box('items');
      if (!it) return;
      var bs = it.querySelectorAll('button');
      for (var i = 0; i < bs.length; i++) {
        var b = bs[i];
        if (b.jy4Hooked) continue;
        var item = itemByName(String(b.textContent || '').trim());
        if (!item) continue;
        b.jy4Hooked = true;
        (function (btn, itm) {
          btn.addEventListener('click', function (ev) {
            try { ev.stopImmediatePropagation(); ev.preventDefault(); } catch (e) {}
            handleItem(itm);
          }, true);
        })(b, item);
      }
    } catch (e) {}
  }

  try {
    if (typeof view === 'function' && view.jyWrappedBy !== MYV) {
      var origView = view;
      var viewWrapped = function (s, g, r) {
        var out = origView.apply(this, arguments);
        try { if (s === JY_SECTION || s === PRARTHNA_SECTION) hookButtons(); } catch (e) {}
        return out;
      };
      viewWrapped.jyWrappedBy = MYV;
      window.view = viewWrapped;
    }
  } catch (e) {}

  /* ---------- click handling ---------- */
  try {
    if (typeof select === 'function' && select.jyWrappedBy !== MYV) {
      var origSelect = select;
      var selWrapped = function (i) {
        try {
          var it = (typeof list !== 'undefined' && list) ? list[i] : null;
          if (it && it.kind && String(it.kind).indexOf('jy4') === 0) {
            if (it.kind === 'jy4live') { openLive(); return; }
            if (it.kind === 'jy4call') { startCall(it.mode); return; }
            if (it.kind === 'jy4chat') { chatNotice(); return; }
            if (it.kind === 'jy4kundli') { openKundli(!!it.edit); return; }
            if (it.kind === 'jy4ask') { openAskFor(it.who); return; }
            if (it.kind === 'jy4pray') { current = null; if (typeof view === 'function') view(PRARTHNA_SECTION, null); say('प्रार्थना और मंत्र। जो सुनना हो, उस पर दो बार टैप करो।'); return; }
            if (it.kind === 'jy4mantra') { openMantra(it.at); return; }
            if (it.kind === 'jy4allpray') { allFourPray(); return; }
            if (it.kind === 'jy4help') {
              var h = 'यहाँ बारह ज्योतिषी हैं। हर नाम के आगे लिखा है कि वह किस विषय का है - जैसे नौकरी, पैसा, शादी, सेहत। पहले अपनी जन्म कुंडली भरो - नाम, तारीख, समय, जगह - फिर हर जवाब तुम्हारी राशि और दशा के हिसाब से आएगा। जिससे पूछना हो उसे चुनो, फिर अपना सवाल लिखो या बोलकर पूछो और भेजो दबाओ। जवाब अपने आप बोला जाएगा। दोबारा सुनने के लिए जवाब सुनो बटन दबाओ। सब ज्योतिषियों से पूछो चुनने पर चार ज्योतिषी जवाब देंगे। प्रार्थना और मंत्र में पंद्रह मंत्र और आरतियाँ हैं। जवाब आस्था और मनोरंजन के लिए हैं, असली भविष्यवाणी नहीं।';
              returnTo = JY_SECTION;
      showText('चार ज्योतिषी - मदद', h);
              say('चार ज्योतिषी। पहले ज्योतिषी चुनो, फिर सवाल पूछो। जवाब अपने आप बोला जाएगा।');
              speak(h);
              return;
            }
          }
        } catch (e) {}
        return origSelect.apply(this, arguments);
      };
      selWrapped.jyWrappedBy = MYV;
      window.select = selWrapped;
    }
  } catch (e) {}

  /* ---------- sawaal ka jawab ---------- */
  try {
    if (typeof askSend === 'function' && askSend.jyWrappedBy !== MYV) {
      var origAskSend = askSend;
      var sendWrapped = function (text) {
        if (callMode) { var nm0 = String(text || '').trim(); doCall(nm0, callMode); return; }
        if (profileStep) { profileAnswer(String(text || '').trim()); return; }
        var q0 = String(text || '').trim();
        if (pendingQ) { q0 = pendingQ + ' ' + q0; pendingQ = null; text = q0; }
        if (!current) return origAskSend.apply(this, arguments);
        var q = q0;
        var inp = box('askInput');
        if (inp && q) inp.value = q;
        if (!q) { say('पहले अपना सवाल लिखो या बोलकर भरो, फिर भेजो दबाओ।'); return; }
        var a = box('askAnswer');
        if (current === 'live') {
          var la = liveAnswer(q);
          var ab = box('askAnswer');
          if (ab) ab.textContent = la;
          say('जवाब तैयार है, ऑन एयर बोलो।');
          speak(la);
          return;
        }
        if (current === 'all') {
          var t = topicOf(q);
          var chosen = [];
          if (t) { for (var ci = 0; ci < JY.length && chosen.length < 3; ci++) { if (JY[ci].topic === t.id) chosen.push(JY[ci]); } }
          var sd = hash(q + '|all|' + dayKey());
          for (var k = 0; chosen.length < 4 && k < JY.length * 2; k++) {
            var cand = JY[(sd + k * 5) % JY.length];
            if (chosen.indexOf(cand) < 0) chosen.push(cand);
          }
          var out = ['इस सवाल पर चार ज्योतिषी बोल रहे हैं: ' + chosen.map(function (j) { return j.name; }).join(', ') + '।'];
          chosen.forEach(function (jy) { out.push(jy.name + ' कहते हैं: ' + answerFor(q, jy, true)); });
          out.push('यह आस्था और मनोरंजन के लिए है, सच्ची भविष्यवाणी नहीं।');
          var all = out.join(' ');
          if (a) a.textContent = all;
          say('चार ज्योतिषी का जवाब सुनो।');
          speak(all);
          return;
        }
        var jy = jyById(current);
        if (!jy) return origAskSend.apply(this, arguments);
        if (!topicOf(q) && q.length < 18) {
          pendingQ = q;
          var clar = 'साफ़ बताओ - यह बात नौकरी-काम की है, पैसा-कारोबार की, शादी-रिश्ते की, सेहत की, पढ़ाई की, घर-जमीन की, या कोई और?';
          var aa = box('askAnswer'); if (aa) aa.textContent = clar;
          say('ज्योतिषी ने पूछा। ' + clar);
          speak(clar);
          return;
        }
        var echo = q.replace(/\s+/g, ' ').trim();
        if (echo.length > 60) echo = echo.slice(0, 60) + '...';
        var ans = 'तुमने पूछा "' + echo + '"। ' + answerFor(q, jy, false);
        if (a) a.textContent = ans;
        say(jy.name + ' का जवाब सुनो।');
        speak(ans);
      };
      sendWrapped.jyWrappedBy = MYV;
      window.askSend = sendWrapped;
    }
  } catch (e) {}

  /* panel band karne par wapas apne hisse me */
  try {
    if (typeof closeAsk === 'function') {
      var origClose = closeAsk;
      window.closeAsk = function () {
        if (!current) return origClose.apply(this, arguments);
        current = null;
        stopSay();
        var ap = box('askPanel'), it = box('items');
        if (ap) ap.hidden = true;
        if (it) it.hidden = false;
        if (typeof view === 'function') view(JY_SECTION, null);
        say('बंद। तुम वापस चार ज्योतिषी में हो।');
      };
    }
  } catch (e) {}

  /* purane Jyotish Sawaal se aane par jyotishi chunna hataa do */
  try {
    if (typeof openAsk === 'function') {
      var origOpen = openAsk;
      window.openAsk = function () { current = null; jy4PanelOpen = false; return origOpen.apply(this, arguments); };
    }
  } catch (e) {}

  /* back button: panel khula ho to band */
  try {
    var b = box('askClose');
    var prevClose = b ? b.onclick : null;
    if (b) b.onclick = function () {
      if (!jy4PanelOpen) { if (prevClose) return prevClose.apply(this, arguments); return; }
      current = null; jy4PanelOpen = false;
      stopSay();
      var ap = box('askPanel'), it = box('items');
      if (ap) ap.hidden = true;
      if (it) it.hidden = false;
      if (typeof view === 'function') view(returnTo || JY_SECTION, null);
      say('बंद। ' + (returnTo === PRARTHNA_SECTION ? 'तुम वापस प्रार्थना और मंत्र में हो।' : (returnTo === LIVE_SECTION ? 'तुम वापस लाइव ज्योतिषी में हो।' : 'तुम वापस चार ज्योतिषी में हो।')));
    };
  } catch (e) {}

  window.jy4 = { version: '1.0', personas: JY.map(function (j) { return j.id; }), answerFor: answerFor };
})();


/* VT Mati Cinema - Radio Vikash FM app ke liye (remote ui.js patch, koi install nahi).
   Player app ka hi hai (VikashPlayer.playUrl) - naya player nahi.
   Har film ka MP4 link curl se test hua (206 + video/mp4).
   Sirf FM app me chalta hai (title check) - Rashi Mitra app me kuch nahi jodta. */
(function () {
  'use strict';
  /* Koi title check nahi. Pehchan seedhi hai: jis app me "Radio" section hai
     (Radio Vikash FM) usme entry jaati hai; jis app me nahi hai (Rashi Mitra)
     wahan kuch nahi hota - insertIntoRadio khud chup-chaap chhod deta hai. */
  if (window.__v34) return;
  window.__v34 = 1;

  var FILMS = [
{"n": "Achhut Kanya","y": "1936","c": "Hindi classics","m": 136,"u": "https://archive.org/download/achhut-kanya-1936-sd-640-480/Achhut%20Kanya%20%281936%29%20SD%20640%20480.mp4","p": "https://archive.org/services/img/achhut-kanya-1936-sd-640-480","id": "achhut-kanya-1936-sd-640-480"},
{"n": "Sant Tukaram","y": "1936","c": "Bhakti","m": 127,"u": "https://archive.org/download/sant-tukaram-1936_202604/Sant_Tukaram_%281936%29.mp4","p": "https://archive.org/services/img/sant-tukaram-1936_202604","id": "sant-tukaram-1936_202604"},
{"n": "Kismet","y": "1943","c": "Hindi classics","m": 118,"u": "https://archive.org/download/Kismet1943/Kismet1943.mp4","p": "https://archive.org/services/img/Kismet1943","id": "Kismet1943"},
{"n": "Anmol Ghadi","y": "1946","c": "Hindi classics","m": 127,"u": "https://archive.org/download/anmol-ghari-1946/Anmol%20Ghari.ia.mp4","p": "https://archive.org/services/img/anmol-ghari-1946","id": "anmol-ghari-1946"},
{"n": "Aag","y": "1948","c": "Hindi classics","m": 128,"u": "https://archive.org/download/aag-1948-film/Aag%20%281948%29.ia.mp4","p": "https://archive.org/services/img/aag-1948-film","id": "aag-1948-film"},
{"n": "Kalpana","y": "1948","c": "Hindi classics","m": 154,"u": "https://archive.org/download/kalpana-1948-hindi/Kalpana%20%281948%29%20USA%20Criterion%20Bluray.mp4","p": "https://archive.org/services/img/kalpana-1948-hindi","id": "kalpana-1948-hindi"},
{"n": "Mahal","y": "1949","c": "Hindi classics","m": 148,"u": "https://archive.org/download/mahal__killer-b--test-print/mahal__killer-b--test-print.ia.mp4","p": "https://archive.org/services/img/mahal__killer-b--test-print","id": "mahal__killer-b--test-print"},
{"n": "Awaara","y": "1951","c": "Hindi classics","m": 168,"u": "https://archive.org/download/AwaaraVOSERajKapoor1951/Awaara%20%28VOSE%20Raj%20Kapoor%2C%201951%29.mp4","p": "https://archive.org/services/img/AwaaraVOSERajKapoor1951","id": "AwaaraVOSERajKapoor1951"},
{"n": "Bhakta Surdas","y": "1952","c": "Hindi classics","m": 122,"u": "https://archive.org/download/bhakta-surdas-1952-arvind-sarsvatibai/Bhakta%20Surdas%20%7B1952%7D%20Arvind%20%20%20Sarsvatibai.ia.mp4","p": "https://archive.org/services/img/bhakta-surdas-1952-arvind-sarsvatibai","id": "bhakta-surdas-1952-arvind-sarsvatibai"},
{"n": "Do Bigha Zamin","y": "1953","c": "Hindi classics","m": 120,"u": "https://archive.org/download/do.-bigha.-zamin.-1953.576p.-mubi.-web-dl.x-264/Do.Bigha.Zamin.1953.576p.MUBI.WEB-DL.x264.mp4","p": "https://archive.org/services/img/do.-bigha.-zamin.-1953.576p.-mubi.-web-dl.x-264","id": "do.-bigha.-zamin.-1953.576p.-mubi.-web-dl.x-264"},
{"n": "Jhansi ki Rani","y": "1953","c": "Hindi classics","m": 97,"u": "https://archive.org/download/jhansi-ki-rani-1953-by-sohrab-modi/Jhansi.Ki.Rani.1953.1080p.WEBRip.x264.AAC-%5BYTS.MX%5D.mp4","p": "https://archive.org/services/img/jhansi-ki-rani-1953-by-sohrab-modi","id": "jhansi-ki-rani-1953-by-sohrab-modi"},
{"n": "Boot Polish","y": "1954","c": "Hindi classics","m": 138,"u": "https://archive.org/download/boot-polish-1954-hindi.-dv-drip.-480p.-xvi-d-ac-3.-arabic.-esubs.-5.1..-by-juleyano/Boot%20Polish%20%281954%29%20Hindi.Dv%20DRip.480p.XviD%2CAC3.Arabic.%20Esubs.5.1..%20BY%20Juleyano.mp4","p": "https://archive.org/services/img/boot-polish-1954-hindi.-dv-drip.-480p.-xvi-d-ac-3.-arabic.-esubs.-5.1..-by-juleyano","id": "boot-polish-1954-hindi.-dv-drip.-480p.-xvi-d-ac-3.-arabic.-esubs.-5.1..-by-juleyano"},
{"n": "Mirza Ghalib","y": "1954","c": "Hindi classics","m": 139,"u": "https://archive.org/download/mirza-ghalib-1954-hindi.-untouched.-web.-dl-480p.-avcx-264.-aac.-esub.-dus-ic-tv.-by-juleyano/Mirza%20Ghalib%20%281954%29%20Hindi.Untouched.WEB.DL480p.AVCx264.AAC.ESub.%5BDusIcTv%5D.BY%20juleyano.mp4","p": "https://archive.org/services/img/mirza-ghalib-1954-hindi.-untouched.-web.-dl-480p.-avcx-264.-aac.-esub.-dus-ic-tv.-by-juleyano","id": "mirza-ghalib-1954-hindi.-untouched.-web.-dl-480p.-avcx-264.-aac.-esub.-dus-ic-tv.-by-juleyano"},
{"n": "Shree 420","y": "1955","c": "Hindi classics","m": 164,"u": "https://archive.org/download/shree-420-1955-raj-kapoor/Shree.420.1955.1080p.WEBRip.x264.AAC-%5BYTS.MX%5D.mp4","p": "https://archive.org/services/img/shree-420-1955-raj-kapoor","id": "shree-420-1955-raj-kapoor"},
{"n": "Bhai Bhai","y": "1956","c": "Hindi classics","m": 165,"u": "https://archive.org/download/bhai-bhai-1956-hindi.-dv-drip.-480p.-xvi-d.-mp-3.-esubs-tmb.-by.juleyano/Bhai-Bhai%20%281956%29%20Hindi.DvDRip.480p.XviD.%20Mp3.Esubs%5BTMB%5D.BY.juleyano.mp4","p": "https://archive.org/services/img/bhai-bhai-1956-hindi.-dv-drip.-480p.-xvi-d.-mp-3.-esubs-tmb.-by.juleyano","id": "bhai-bhai-1956-hindi.-dv-drip.-480p.-xvi-d.-mp-3.-esubs-tmb.-by.juleyano"},
{"n": "Jagte Raho","y": "1956","c": "Hindi classics","m": 138,"u": "https://archive.org/download/jagte-raho-1956/Jagte%20Raho%201956.mp4","p": "https://archive.org/services/img/jagte-raho-1956","id": "jagte-raho-1956"},
{"n": "Mother India","y": "1957","c": "Hindi classics","m": 179,"u": "https://archive.org/download/mother-india-1957/Mother%20India%20%281957%29.ia.mp4","p": "https://archive.org/services/img/mother-india-1957","id": "mother-india-1957"},
{"n": "Pyaasa","y": "1957","c": "Hindi classics","m": 143,"u": "https://archive.org/download/pyaasa-1957-hindi/Pyaasa%20%281957%29%20IND%20Ultra%20Bluray.mp4","p": "https://archive.org/services/img/pyaasa-1957-hindi","id": "pyaasa-1957-hindi"},
{"n": "Chalti Ka Naam Gaadi","y": "1958","c": "Hindi classics","m": 164,"u": "https://archive.org/download/chalti-ka-naam-gaadi-1958/Chalti%20Ka%20Naam%20Gaadi%281958%29.mp4","p": "https://archive.org/services/img/chalti-ka-naam-gaadi-1958","id": "chalti-ka-naam-gaadi-1958"},
{"n": "Madhumati","y": "1958","c": "Hindi classics","m": 163,"u": "https://archive.org/download/madhumati-1958-hindi.-ntsc.-dv-drip.-576p.-x-264.-ac-3.-esub.-5.1-dude-lu-ci-fe-/Madhumati%20%281958%29%20Hindi.NTSC.%20DvDRip.576p.%20x264.AC3.Esub.5.1%20%20%5BDudeLuCiFeR%5D%20%7BTeam%20ExD%7D%20BY%20Juleyano.mp4","p": "https://archive.org/services/img/madhumati-1958-hindi.-ntsc.-dv-drip.-576p.-x-264.-ac-3.-esub.-5.1-dude-lu-ci-fe-","id": "madhumati-1958-hindi.-ntsc.-dv-drip.-576p.-x-264.-ac-3.-esub.-5.1-dude-lu-ci-fe-"},
{"n": "Anari","y": "1959","c": "Hindi classics","m": 157,"u": "https://archive.org/download/anari-1959/Anari%20%281959%29.ia.mp4","p": "https://archive.org/services/img/anari-1959","id": "anari-1959"},
{"n": "Dil Deke Dekho","y": "1959","c": "Hindi classics","m": 171,"u": "https://archive.org/download/dil-deke-dekho-1959-hindi.dvdrip.-480p.x-264.aac.e.sub.by.juleyano-1/Dil%20Deke%20Dekho%20%281959%29%20Hindi.dvdrip.480p.x264.aac.e.sub.by.juleyano%2C%2C%2C-1.mp4","p": "https://archive.org/services/img/dil-deke-dekho-1959-hindi.dvdrip.-480p.x-264.aac.e.sub.by.juleyano-1","id": "dil-deke-dekho-1959-hindi.dvdrip.-480p.x-264.aac.e.sub.by.juleyano-1"},
{"n": "Kaagaz Ke Phool","y": "1959","c": "Hindi classics","m": 134,"u": "https://archive.org/download/kaagaz-ke-phool-1959-1080p-amzn-webdl/Kaagaz.Ke.Phool.1959.1080p.AMZN.WEB-DL.DD2.0.H.264-Telly.mp4","p": "https://archive.org/services/img/kaagaz-ke-phool-1959-1080p-amzn-webdl","id": "kaagaz-ke-phool-1959-1080p-amzn-webdl"},
{"n": "Kangan","y": "1959","c": "Hindi classics","m": 148,"u": "https://archive.org/download/kangan-1959-hindi.-untouched.-web.-dl-480p.-avcx-264.-aac.-esub.-dus-ic-tv.-by-juleyano/Kangan%20%281959%29%20Hindi.Untouched.WEB.DL480p.AVCx264.AAC.ESub.%5BDusIcTv%5D.BY%20juleyano.mp4","p": "https://archive.org/services/img/kangan-1959-hindi.-untouched.-web.-dl-480p.-avcx-264.-aac.-esub.-dus-ic-tv.-by-juleyano","id": "kangan-1959-hindi.-untouched.-web.-dl-480p.-avcx-264.-aac.-esub.-dus-ic-tv.-by-juleyano"},
{"n": "Basant","y": "1960","c": "Hindi classics","m": 165,"u": "https://archive.org/download/basant-1960-hindi.-webrip.-480p.-x-264.-aac.-arabic.-esub.-by.juleyano/Basant%20%281960%29%20Hindi.WEBRip.480p.X264.AAC.Arabic.ESub.By.juleyano.ia.mp4","p": "https://archive.org/services/img/basant-1960-hindi.-webrip.-480p.-x-264.-aac.-arabic.-esub.-by.juleyano","id": "basant-1960-hindi.-webrip.-480p.-x-264.-aac.-arabic.-esub.-by.juleyano"},
{"n": "Kohinoor","y": "1960","c": "Hindi classics","m": 151,"u": "https://archive.org/download/kohinoor-1960-hindi.-1-cd.-dv-drip.-480p.-x-264.-aac.-arabic.-e.-subs.-tmb.-by.juleyano/Kohinoor%20%281960%29%20Hindi.1CD.DvDrip.480p.%20x264.AAC.Arabic.E.Subs.%5BTMB%5D.%20BY.juleyano.mp4","p": "https://archive.org/services/img/kohinoor-1960-hindi.-1-cd.-dv-drip.-480p.-x-264.-aac.-arabic.-e.-subs.-tmb.-by.juleyano","id": "kohinoor-1960-hindi.-1-cd.-dv-drip.-480p.-x-264.-aac.-arabic.-e.-subs.-tmb.-by.juleyano"},
{"n": "Mughal-e-Azam","y": "1960","c": "Hindi classics","m": 184,"u": "https://archive.org/download/mughal-e-azam-ind/Mughal-E-Azam%20%281960%29%20IND%20Shemaroo%20Bluray.mp4","p": "https://archive.org/services/img/mughal-e-azam-ind","id": "mughal-e-azam-ind"},
{"n": "Gunga Jumna","y": "1961","c": "Hindi classics","m": 174,"u": "https://archive.org/download/gunga-jumna-1961/Gunga%20Jumna%20%281961%29.mp4","p": "https://archive.org/services/img/gunga-jumna-1961","id": "gunga-jumna-1961"},
{"n": "Hamrahi","y": "1963","c": "Hindi classics","m": 161,"u": "https://archive.org/download/hamrahi-1963-hindi.-untouched.-web.-dl.-480p.-avcx-264.-aac..-dus-ic-tv.-by-juleyano/Hamrahi%20%281963%29%20Hindi.Untouched.WEB.DL.480p.AVCx264.AAC..%5BDusIcTv%5D.BY%20juleyano.mp4","p": "https://archive.org/services/img/hamrahi-1963-hindi.-untouched.-web.-dl.-480p.-avcx-264.-aac..-dus-ic-tv.-by-juleyano","id": "hamrahi-1963-hindi.-untouched.-web.-dl.-480p.-avcx-264.-aac..-dus-ic-tv.-by-juleyano"},
{"n": "Dil Diya Dard Liya","y": "1966","c": "Hindi classics","m": 160,"u": "https://archive.org/download/dil-diya-dard-liya-1966/Dil%20Diya%20Dard%20Liya%281966%29.ia.mp4","p": "https://archive.org/services/img/dil-diya-dard-liya-1966","id": "dil-diya-dard-liya-1966"}
  ];

  var CATS = ['Hindi classics', 'Bhakti', 'Comedy', 'Action'];

  function say(t) {
    var s = String(t || '');
    if (!s) return;
    try { if (window.VikashPlayer && VikashPlayer.speak) { VikashPlayer.speak(s); return; } } catch (e) { }
    try { if (window.AndroidAudio && AndroidAudio.speak) { AndroidAudio.speak(s); return; } } catch (e) { }
    try { if (typeof announce === 'function') announce(s); } catch (e) { }
  }
  function line(f) { return f.n + (f.y ? ' (' + f.y + ')' : '') + ', ' + f.m + ' minute'; }
  function idxOf(f) { for (var i = 0; i < FILMS.length; i++) if (FILMS[i] === f) return i; return -1; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  /* remote se film ka naam ya id kuch bhi aaye - "kismet-1943", "Kismet 1943",
     "Kismet1943", "mahal" - sab chalta hai */
  function findFilm(q) {
    var k = String(q || '').trim();
    if (!k) return null;
    var nk = norm(k), i, f, ni, nn;
    for (i = 0; i < FILMS.length; i++) if (String(FILMS[i].id || '').toLowerCase() === k.toLowerCase()) return FILMS[i];
    for (i = 0; i < FILMS.length; i++) { ni = norm(FILMS[i].id); if (ni && (ni === nk || ni.indexOf(nk) === 0 || nk.indexOf(ni) === 0)) return FILMS[i]; }
    for (i = 0; i < FILMS.length; i++) { ni = norm(FILMS[i].id); if (ni && nk.length > 3 && ni.indexOf(nk) >= 0) return FILMS[i]; }
    for (i = 0; i < FILMS.length; i++) {
      f = FILMS[i]; nn = norm(f.n);
      if (!nn) continue;
      var y = String(f.y || '');
      if (nk.indexOf(nn) >= 0 && (!y || nk.indexOf(y) >= 0 || nk === nn)) return f;
    }
    for (i = 0; i < FILMS.length; i++) { nn = norm(FILMS[i].n); if (nn && nk && (nn.indexOf(nk) === 0 || nk.indexOf(nn) === 0)) return FILMS[i]; }
    return null;
  }

  /* ---------------- panel ---------------- */
  var panel, titleEl, bodyEl;
  function build() {
    if (panel) return;
    panel = document.createElement('div');
    panel.id = 'v34Panel';
    panel.style.cssText = 'position:fixed;inset:0;background:#0b0b0b;color:#eee;z-index:10001;display:none;overflow:auto;padding:14px;font-size:20px;line-height:1.5';
    titleEl = document.createElement('h2');
    titleEl.style.cssText = 'font-size:26px;margin:6px 0 12px;color:#f3d98b;background:linear-gradient(90deg,#16244f 0%,#5e1626 60%,#7b1e2b 100%);border:1px solid #c9a24a;border-radius:12px;padding:8px 10px';
    bodyEl = document.createElement('div');
    var back = document.createElement('button');
    back.textContent = 'Back';
    back.style.cssText = 'position:sticky;bottom:8px;width:100%;min-height:76px;font-size:22px;margin-top:16px;border-radius:12px;border:2px solid #c9a24a;background:#12304a;color:#fff';
    back.onclick = function () { panel.style.display = 'none'; say('Back.'); };
    panel.appendChild(titleEl); panel.appendChild(bodyEl); panel.appendChild(back);
    document.body.appendChild(panel);
  }
  function open(t) {
    build();
    try { ['v17Panel', 'v19Panel', 'v31Panel'].forEach(function (id) { var p = document.getElementById(id); if (p) p.style.display = 'none'; }); } catch (e) { }
    titleEl.textContent = t;
    bodyEl.innerHTML = '';
    panel.style.display = 'block';
    panel.scrollTop = 0;
  }
  function para(t) {
    var p = document.createElement('p');
    p.textContent = t;
    p.style.cssText = 'margin:10px 0;font-size:20px;color:#f0f0f0';
    bodyEl.appendChild(p);
    return p;
  }
  function big(t, fn) {
    var b = document.createElement('button');
    b.textContent = t;
    b.style.cssText = 'display:block;width:100%;min-height:76px;font-size:22px;margin:10px 0;border-radius:12px;border:2px solid #c9a24a;background:#12304a;color:#fff';
    if (fn) b.onclick = fn;
    bodyEl.appendChild(b);
    return b;
  }

  /* ---------------- film chalao ---------------- */
  var CUR = null;            /* ab kaun si film */
  var AUTO = { on: false, mode: 'auto', timer: null, idx: -1 };

  function playFilm(f) {
    if (!f) return;
    CUR = f;
    if (AUTO.on) {
      if (panel && panel.style.display === 'block') channelScreen();
      try {
        if (window.VikashPlayer && VikashPlayer.playUrl) VikashPlayer.playUrl(f.n + (f.y ? ' (' + f.y + ')' : ''), f.u);
        else say('Player is phone par nahi khula.');
      } catch (e) { }
      say('Now Playing: ' + f.n + (f.y ? ', ' + f.y : '') + '.');
      return;
    }
    open('Playing');
    var img = document.createElement('img');
    img.src = f.p;
    img.alt = f.n + ' poster';
    img.style.cssText = 'width:100%;max-width:360px;border-radius:12px;border:2px solid #c9a24a;display:block;margin:0 auto 12px';
    bodyEl.appendChild(img);
    para(line(f));
    big('Stop', function () { stopFilm(); });
    big('Play', function () { playAgain(); });
    big('Next Movie', function () { stepFilm(1); });
    big('Previous Movie', function () { stepFilm(-1); });
    big('Which movie now', function () { sayNow(); });
    say('Playing ' + f.n + (f.y ? ', ' + f.y : '') + '. ' + f.m + ' minute.');
    try {
      if (window.VikashPlayer && VikashPlayer.playUrl) { VikashPlayer.playUrl(f.n + (f.y ? ' (' + f.y + ')' : ''), f.u); return; }
    } catch (e) { }
    para('Player is phone par nahi khula.');
  }
  function stopFilm() {
    try { if (window.VikashPlayer && VikashPlayer.pause) VikashPlayer.pause(0); } catch (e) { }
    say('Stopped.');
  }
  function playAgain() {
    try { if (window.VikashPlayer && VikashPlayer.resume) { VikashPlayer.resume(0); say('Playing.'); return; } } catch (e) { }
    if (CUR) playFilm(CUR);
  }
  function stepFilm(d) {
    var i = CUR ? idxOf(CUR) : -1;
    if (i < 0) i = (d > 0 ? -1 : 0);
    i = (i + d + FILMS.length) % FILMS.length;
    if (AUTO.on) { AUTO.idx = i; }
    playFilm(FILMS[i]);
  }
  function sayNow() {
    if (AUTO.on) { say(autoLine()); return; }
    if (CUR) { say('Now: ' + CUR.n + (CUR.y ? ', ' + CUR.y : '') + '.'); return; }
    say('Koi film nahi chal rahi. Live TV kholo.');
  }

  /* ---------------- vigyapan: har 5 minute par, 5 se 10 vigyapan ---------------- */
  var AD_EVERY_MS = 5 * 60 * 1000;
  var AD = { timer: null, busy: false };
  var PROMO_BASE = 'https://vikashtirkey.github.io/app/promo';
  var PROMO_N = 10;
  var promoCount = 0;
  var adWrap = null, adVideo = null;

  function adOverlayShow() {
    if (adWrap) return;
    adWrap = document.createElement('div');
    adWrap.id = 'v34Ad';
    adWrap.setAttribute('style', 'position:fixed;left:0;top:0;right:0;bottom:0;background:#000;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px');
    adVideo = document.createElement('video');
    adVideo.setAttribute('playsinline', '');
    adVideo.setAttribute('style', 'width:100%;max-height:70%;background:#000');
    adVideo.autoplay = true;
    var label = document.createElement('div');
    label.id = 'v34AdLabel';
    label.setAttribute('style', 'color:#fff;font-size:24px;text-align:center;padding:10px;line-height:1.4');
    label.textContent = 'Advertisement';
    adWrap.appendChild(adVideo);
    adWrap.appendChild(label);
    try { document.body.appendChild(adWrap); } catch (e) { adWrap = null; }
  }
  function adOverlayHide() {
    try { if (adVideo) adVideo.pause(); } catch (e) { }
    try { if (adWrap && adWrap.parentNode) adWrap.parentNode.removeChild(adWrap); } catch (e) { }
    adWrap = null; adVideo = null;
  }
  function adLabel(t) {
    try { var l = document.getElementById('v34AdLabel'); if (l) l.textContent = t; } catch (e) { }
  }
  /* ek vigyapan: khatam ho, fail ho, ya 20 second - teeno me agla */
  function playPromo(n, done) {
    adOverlayShow();
    if (!adVideo) { done(false); return; }
    var fin = false;
    function end(ok) {
      if (fin) return;
      fin = true;
      try { adVideo.onended = null; adVideo.onerror = null; } catch (e) { }
      try { adVideo.pause(); } catch (e) { }
      done(ok);
    }
    adVideo.onended = function () { end(true); };
    adVideo.onerror = function () { end(false); };
    try {
      adVideo.src = PROMO_BASE + n + '.mp4';
      var pr = adVideo.play();
      if (pr && pr.catch) pr.catch(function () { end(false); });
    } catch (e) { end(false); return; }
    setTimeout(function () { end(false); }, 20000);
  }
  function adBreak(done) {
    if (!AUTO.on || AD.busy) { if (done) done(); return; }
    AD.busy = true;
    var total = 5 + (promoCount % 6);      /* 5 se 10 */
    var played = 0, fails = 0;
    say('Advertisement. ' + total + ' ads.');
    adLabel('Advertisement. ' + total + ' ads.');
    try { if (window.VikashPlayer && VikashPlayer.pause) VikashPlayer.pause(0); } catch (e) { }
    function finish() {
      adOverlayHide();
      AD.busy = false;
      if (done) { done(); return; }
      if (!AUTO.on) return;
      try { if (window.VikashPlayer && VikashPlayer.resume) VikashPlayer.resume(0); } catch (e) { }
      say('Film chalu.');
    }
    function next() {
      if (!AUTO.on) { finish(); return; }
      if (played >= total || fails >= 3) { finish(); return; }
      played++;
      promoCount = (promoCount % PROMO_N) + 1;
      adLabel('Advertisement ' + played + ' of ' + total);
      playPromo(promoCount, function (ok) {
        if (!ok) fails++;
        setTimeout(next, 1000);
      });
    }
    next();
  }
  function adScheduleStart() {
    adScheduleStop();
    AD.timer = setInterval(adBreak, AD_EVERY_MS);
  }
  function adScheduleStop() {
    if (AD.timer) { clearInterval(AD.timer); AD.timer = null; }
  }

  /* ---------------- Live TV: din bhar ka fixed channel ---------------- */
  var CYCLE_MIN = 0;
  var STARTS = [];
  (function () {
    var t = 0;
    for (var i = 0; i < FILMS.length; i++) { STARTS.push(t); t += Math.max(30, FILMS[i].m); }
    CYCLE_MIN = t;
  })();
  function autoNow() {
    var d = new Date();
    var nowMin = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    var pos = nowMin % CYCLE_MIN;
    for (var i = FILMS.length - 1; i >= 0; i--) if (STARTS[i] <= pos) return { i: i, left: Math.max(0, STARTS[i] + Math.max(30, FILMS[i].m) - pos) };
    return { i: 0, left: Math.max(30, FILMS[0].m) };
  }
  function autoLine() {
    var a = autoNow();
    var next = FILMS[(a.i + 1) % FILMS.length];
    return 'Now: ' + FILMS[a.i].n + (FILMS[a.i].y ? ' (' + FILMS[a.i].y + ')' : '') + '. Next: ' + next.n + (next.y ? ' (' + next.y + ')' : '') + '.';
  }
  /* ---------------- samachar: do filmon ke beech ---------------- */
  var NEWS_URL = 'https://vikashtirkey.github.io/app/news.json';
  var NEWS_BASE = 'https://vikashtirkey.github.io/';
  var newsWrap = null, newsAudio = null;

  function newsHide() {
    try { if (newsAudio) { newsAudio.onended = null; newsAudio.onerror = null; newsAudio.pause(); } } catch (e) { }
    try { if (newsWrap && newsWrap.parentNode) newsWrap.parentNode.removeChild(newsWrap); } catch (e) { }
    newsWrap = null; newsAudio = null;
  }
  function newsCard(d, done) {
    var lines = (d && d.headlines) ? d.headlines.slice(0, 6) : [];
    if (!lines.length) { done(); return; }
    newsWrap = document.createElement('div');
    newsWrap.id = 'v34News';
    newsWrap.setAttribute('style', 'position:fixed;left:0;top:0;right:0;bottom:0;background:#0a1230;color:#fff;z-index:99998;overflow:auto;padding:16px');
    var h = document.createElement('h2');
    h.setAttribute('style', 'margin:4px 0 14px;font-size:30px;color:#ffd27a;text-align:center');
    h.textContent = 'Radio Vikash Samachar';
    newsWrap.appendChild(h);
    var ul = document.createElement('ul');
    ul.setAttribute('style', 'margin:0;padding-left:22px');
    for (var i = 0; i < lines.length; i++) {
      var li = document.createElement('li');
      li.setAttribute('style', 'font-size:24px;line-height:1.45;margin:0 0 12px');
      li.textContent = String(lines[i]);
      ul.appendChild(li);
    }
    newsWrap.appendChild(ul);
    try { document.body.appendChild(newsWrap); } catch (e) { newsWrap = null; done(); return; }

    var fin = false;
    function end(ok) {
      if (fin) return;
      fin = true;
      newsHide();
      done();
    }
    try {
      newsAudio = document.createElement('audio');
      var src = String(d.audio || 'app/news.mp3');
      if (src.indexOf('http') !== 0) src = NEWS_BASE + src.replace(/^\/+/, '');
      newsAudio.src = src;
      newsAudio.autoplay = true;
      newsAudio.onended = function () { end(true); };
      newsAudio.onerror = function () { end(false); };   /* news na chale to break skip, film chalti rahe */
      var pr = newsAudio.play();
      if (pr && pr.catch) pr.catch(function () { end(false); });
    } catch (e) { end(false); return; }
    setTimeout(function () { end(false); }, 300000);     /* 5 minute se lamba news card na rahe */
  }
  function newsBreak(done) {
    if (!AUTO.on) { done(); return; }
    var url = NEWS_URL + '?t=' + Date.now();
    function handle(txt) {
      var d = null;
      try { d = JSON.parse(txt); } catch (e) { d = null; }
      if (!d || !d.headlines || !d.headlines.length) { done(); return; }
      newsCard(d, done);
    }
    try {
      if (typeof fetch === 'function') {
        fetch(url, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(handle).catch(function () { done(); });
        return;
      }
    } catch (e) { }
    try {
      var x = new XMLHttpRequest();
      x.open('GET', url, true);
      x.onreadystatechange = function () { if (x.readyState === 4) { if (x.status === 200) handle(x.responseText); else done(); } };
      x.send();
    } catch (e) { done(); }
  }
  /* do filmon ke beech: samachar -> 5-10 vigyapan -> agli film */
  function betweenFilms(done) {
    newsBreak(function () {
      if (!AUTO.on) { done(); return; }
      adBreak(done);
    });
  }

  function scheduleNext() {
    if (!AUTO.on) return;
    var a = autoNow();
    if (AUTO.timer) clearTimeout(AUTO.timer);
    AUTO.timer = setTimeout(function () {
      if (!AUTO.on) return;
      var b = autoNow();
      AUTO.idx = b.i;
      betweenFilms(function () {
        if (!AUTO.on) return;
        playFilm(FILMS[b.i]);
        adScheduleStart();
        scheduleNext();
      });
    }, Math.max(30, a.left * 60) * 1000);
  }
  function vtResumeSeek(f, leftMin) {
    /* app band ho kar wapas khule to film shuru se nahi, jahan channel par chal rahi thi wahan se */
    try {
      var P = window.VikashPlayer; if (!P || !f) return;
      var elapsed = Math.round((Math.max(30, f.m) - Math.max(0, leftMin)) * 60);
      if (!(elapsed > 60)) return;
      setTimeout(function () {
        try {
          var posFn = P.getPosition || P.getCurrentPosition;
          if (typeof posFn !== 'function') return;
          var pos = Number(posFn.call(P));
          if (!isFinite(pos)) return;
          var inMs = pos > 500;
          var target = inMs ? elapsed * 1000 : elapsed;
          if (typeof P.seek === 'function') P.seek(target);
          else if (typeof P.seekTo === 'function') P.seekTo(target);
        } catch (e) { }
      }, 3000);
    } catch (e) { }
  }
  function autoPlay(fromTimer) {
    var a = autoNow();
    AUTO.idx = a.i;
    if (!fromTimer || !CUR || idxOf(CUR) !== a.i) {
      /* pehle vigyapan, phir film */
      var f0 = FILMS[a.i];
      try { if (window.VikashPlayer && VikashPlayer.stop) VikashPlayer.stop(); } catch (e) { }
      adBreak(function () {
        if (!AUTO.on) return;
        playFilm(f0);
        vtResumeSeek(f0, a.left);
      });
    }
    adScheduleStart();
    scheduleNext();
  }
  function autoStart() {
    AUTO.on = true; AUTO.mode = 'auto';
    autoPlay(false);
    channelScreen();
  }
  function autoStop() {
    AUTO.on = false; AUTO.mode = 'auto';
    if (AUTO.timer) { clearTimeout(AUTO.timer); AUTO.timer = null; }
    adScheduleStop();
    try { if (window.VikashPlayer && VikashPlayer.stop) VikashPlayer.stop(); } catch (e) { }
    say('Live TV stopped.');
    channelScreen();
  }

  /* ---------------- remote control: app/cinema-live.json ---------------- */
  var REMOTE_URL = 'https://vikashtirkey.github.io/app/cinema-live.json';
  var REMOTE = { last: null, timer: null };
  function applyRemote(d) {
    if (!d) return;
    var mode = String(d.mode || 'auto').toLowerCase();
    if (mode === 'fixed') {
      var f = findFilm(d.film);
      if (!f) { say('Remote film not found: ' + String(d.film || '') + '.'); return; }
      if (f) {
        AUTO.on = false; AUTO.mode = 'fixed';
        if (AUTO.timer) { clearTimeout(AUTO.timer); AUTO.timer = null; }
        adScheduleStop();
        playFilm(f);
        say('Remote: ' + f.n + '.');
        return;
      }
    }
    AUTO.mode = 'auto';
    AUTO.on = true;
    autoPlay(false);
    say('Remote: Live TV.');
  }
  function remoteCheck() {
    var url = REMOTE_URL + '?t=' + Date.now();
    function handle(txt) {
      try {
        var d = JSON.parse(txt);
        if (!d) return;
        var seq = String(d.seq === undefined ? '' : d.seq);
        if (REMOTE.last === seq) return;
        REMOTE.last = seq;
        applyRemote(d);
      } catch (e) { }
    }
    try {
      if (typeof fetch === 'function') {
        fetch(url, { cache: 'no-store' }).then(function (r) { return r.text(); }).then(handle).catch(function () { });
        return;
      }
    } catch (e) { }
    try {
      var x = new XMLHttpRequest();
      x.open('GET', url, true);
      x.onreadystatechange = function () { if (x.readyState === 4 && x.status === 200) handle(x.responseText); };
      x.send();
    } catch (e) { }
  }
  function remoteStart() {
    remoteCheck();
    setTimeout(remoteCheck, 20000);
    if (REMOTE.timer) clearInterval(REMOTE.timer);
    REMOTE.timer = setInterval(remoteCheck, 150000);   /* har 2.5 minute */
  }

  /* ---------------- screens ---------------- */
  function catScreen(cat) {
    var list = FILMS.filter(function (f) { return f.c === cat; });
    open(cat + ' - ' + list.length + ' movies');
    big('Watch all movies', function () { say(list.map(line).join('. ')); });
    for (var i = 0; i < list.length; i++) {
      (function (f) { big(line(f), function () { playFilm(f); }); })(list[i]);
    }
    say(cat + '. ' + list.length + ' movies.');
  }

  /* asli TV jaisa channel: kholte hi jo chal raha hai wo chalta hai */
  var CH = { started: false };
  function channelStart() {
    AUTO.on = true; AUTO.mode = 'auto'; CH.started = true;
    autoPlay(false);
  }
  function channelScreen() {
    open('VT Mati Cinema - Live TV');
    var a = autoNow();
    var nowF = FILMS[a.i], nextF = FILMS[(a.i + 1) % FILMS.length];
    var p1 = document.createElement('p');
    p1.id = 'v34Now';
    p1.style.cssText = 'margin:6px 0;font-size:24px;color:#ffd27a';
    p1.textContent = 'Now Playing: ' + nowF.n + (nowF.y ? ' (' + nowF.y + ')' : '');
    var p2 = document.createElement('p');
    p2.id = 'v34Next';
    p2.style.cssText = 'margin:6px 0;font-size:20px;color:#cfd8e3';
    p2.textContent = 'Up Next: ' + nextF.n + (nextF.y ? ' (' + nextF.y + ')' : '');
    bodyEl.appendChild(p1);
    bodyEl.appendChild(p2);
    big('Next Movie', function () { stepFilm(1); });
    big('Previous Movie', function () { stepFilm(-1); });
    big('Stop', function () { stopFilm(); });
    big('Play', function () { playAgain(); });
    big('All Movies', function () { allScreen(); });
    say('Live TV. Now Playing: ' + nowF.n + '. Up Next: ' + nextF.n + '.');
  }
  function allScreen() {
    open('All Movies');
    para(FILMS.length + ' movies - sab public domain, archive.org se. Internet chahiye.');
    for (var i = 0; i < CATS.length; i++) {
      (function (cat) {
        var n = FILMS.filter(function (f) { return f.c === cat; }).length;
        if (!n) return;
        big(cat + ' - ' + n + ' movies', function () { catScreen(cat); });
      })(CATS[i]);
    }
    big('Read all movie names', function () { say(FILMS.map(line).join('. ')); });
    say('All Movies. ' + FILMS.length + ' movies.');
  }

  window.__v34Cinema = { home: channelScreen, cat: catScreen, all: allScreen, films: FILMS, autoLine: autoLine, autoStart: autoStart, autoStop: autoStop, now: autoNow, find: findFilm, news: newsBreak, between: betweenFilms };

  /* entry seedha "Radio" section ke andar jaati hai - station list me sabse upar.
     Home ki list me koi naya section nahi jodta. */
  var LIVE_ITEM = { name: 'VT Mati Cinema - Live TV', id: 'v34live', kind: 'v34live' };
  function insertIntoRadio(list) {
    if (!Array.isArray(list)) return list;
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s || s.name !== 'Radio') continue;
      var groups = s.groups || (s.groups = []);
      if (!groups.length) groups.push({ name: 'Radio', items: [] });
      var g = groups[0];
      if (!g) return list;
      if (!g.items) g.items = [];
      var has = false;
      for (var j = 0; j < g.items.length; j++) if (g.items[j] && g.items[j].id === 'v34live') has = true;
      if (!has) g.items.unshift(LIVE_ITEM);
      window.__v34Radio = s;
      return list;
    }
    return list;
  }

  document.addEventListener('click', function (ev) {
    try {
      var el = ev.target;
      while (el && el.tagName !== 'BUTTON') el = el.parentElement;
      if (!el) return;
      var t = String(el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.indexOf('VT Mati Cinema') === 0) { ev.preventDefault(); ev.stopPropagation(); if (!CH.started) channelStart(); else channelScreen(); return; }
      for (var i = 0; i < FILMS.length; i++) {
        if (t.indexOf(line(FILMS[i])) === 0) { ev.preventDefault(); ev.stopPropagation(); playFilm(FILMS[i]); return; }
      }
    } catch (e) { }
  }, true);

  /* FM app apni home list arrange() se banati hai aur aage bhi dobara banati hai
     (catalog, kahani, news, downloads aane par). Isliye arrange ko lapet dete hain
     taki section har baar wapas jud jaye. */
  try {
    if (typeof window.arrange === 'function' && !window.arrange.__v34) {
      var _arr = window.arrange;
      var _wrap = function (list) {
        var out = _arr(list);
        try {
          insertIntoRadio(out);
        } catch (e) { }
        return out;
      };
      _wrap.__v34 = 1;
      window.arrange = _wrap;
    }
  } catch (e) { }
  try {
    if (typeof sections !== 'undefined' && Array.isArray(sections)) {
      insertIntoRadio(sections);
      if (typeof buildHome === 'function') buildHome();
    }
  } catch (e) { }
  try { remoteStart(); } catch (e) { }
})();

/* ============================================================
   YouTube filmein - official channels (Rajshri, Shemaroo, Goldmines, Ultra Movie Parlour).
   Har video ka channel YouTube ke oembed se check kiya gaya (author_name = official channel).
   Tap karne par YouTube app/browser me khulta hai - app ke andar embed abhi band hai (CSP).
   v10 - 30 Dec 2026
   ============================================================ */
(function () {
  'use strict';
  if (window.__ytGroup) return;
  window.__ytGroup = 1;
  var ITEMS = [
{"name": "Nadiya Ke Paar (1982)", "kind": "external", "url": "https://www.youtube.com/watch?v=D4dsSqRuQsg"},
{"name": "Amar Akbar Anthony (1977)", "kind": "external", "url": "https://www.youtube.com/watch?v=aO-F8JsXG2g"},
{"name": "Deewaar (1975)", "kind": "external", "url": "https://www.youtube.com/watch?v=xuOQqWU2UQA"},
{"name": "Abhimaan (1973)", "kind": "external", "url": "https://www.youtube.com/watch?v=_OJXuIuyyfs"},
{"name": "Naseeb (1981)", "kind": "external", "url": "https://www.youtube.com/watch?v=dBeS7fGI57U"},
{"name": "Sooryavansham (1999)", "kind": "external", "url": "https://www.youtube.com/watch?v=vB2m1uRF30c"},
{"name": "Koi Mil Gaya (2003)", "kind": "external", "url": "https://www.youtube.com/watch?v=Mhb4OOLk9W0"},
{"name": "Dabangg (2010)", "kind": "external", "url": "https://www.youtube.com/watch?v=7AbRB4QgxJ8"},
{"name": "Guide (1965)", "kind": "external", "url": "https://www.youtube.com/watch?v=lQ-OEq0k75c"},
{"name": "Anupama (1966)", "kind": "external", "url": "https://www.youtube.com/watch?v=_7BoOozJ0a4"},
{"name": "Teen Devian (1965)", "kind": "external", "url": "https://www.youtube.com/watch?v=QO3lT1OxweU"},
{"name": "Beti Bete (1964)", "kind": "external", "url": "https://www.youtube.com/watch?v=L2_DluYBg8U"},
{"name": "Dil Tera Deewana (1962)", "kind": "external", "url": "https://www.youtube.com/watch?v=qZ5rE0G1I_Y"},
{"name": "Joroo Ka Ghulam (1972)", "kind": "external", "url": "https://www.youtube.com/watch?v=qnTQWMtQ8uE"},
{"name": "Maha Badmash (1977)", "kind": "external", "url": "https://www.youtube.com/watch?v=TCbqeesGjP4"},
{"name": "Kaalia (1981)", "kind": "external", "url": "https://www.youtube.com/watch?v=ExT8FwP3HwQ"},
{"name": "Angoor (1982)", "kind": "external", "url": "https://www.youtube.com/watch?v=tmehQk4HT3A"},
{"name": "Bidaai (1974)", "kind": "external", "url": "https://www.youtube.com/watch?v=dn9XCuaalzM"},
{"name": "Kanoon Apna Apna (1989)", "kind": "external", "url": "https://www.youtube.com/watch?v=Xsq-TgU4BVM"},
{"name": "Bol Radha Bol (1992)", "kind": "external", "url": "https://www.youtube.com/watch?v=r3UJ7Ec-h9s"},
{"name": "Vishwatma (1992)", "kind": "external", "url": "https://www.youtube.com/watch?v=N5ocp5a5XK8"},
{"name": "Waqt Ki Awaz (1988)", "kind": "external", "url": "https://www.youtube.com/watch?v=6zWErKTcMw8"},
{"name": "Jaanwar (1999)", "kind": "external", "url": "https://www.youtube.com/watch?v=K8b30OxpGAI"},
{"name": "Bhagam Bhag (2006)", "kind": "external", "url": "https://www.youtube.com/watch?v=6FqUN9MO0zc"},
{"name": "English Vinglish (2012)", "kind": "external", "url": "https://www.youtube.com/watch?v=eevIK0_FEpM"}
  ];
  var GROUP = { name: 'YouTube filmein', items: ITEMS };
  function insert(list) {
    if (!Array.isArray(list)) return list;
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (!s || s.name !== 'Radio') continue;
      var gs = s.groups || (s.groups = []);
      for (var j = 0; j < gs.length; j++) if (gs[j] && gs[j].name === 'YouTube filmein') { gs[j].items = ITEMS; return list; }
      var at = 0;
      for (var k = 0; k < gs.length; k++) if (gs[k] && gs[k].name === 'VT Mati Cinema') at = k + 1;
      gs.splice(at, 0, GROUP);
      return list;
    }
    return list;
  }
  try {
    if (typeof window.arrange === 'function' && !window.arrange.__yt) {
      var _a = window.arrange;
      var _w = function (list) { var out = _a(list); try { insert(out); } catch (e) { } return out; };
      _w.__yt = 1;
      window.arrange = _w;
    }
  } catch (e) { }
  try { if (typeof sections !== 'undefined' && Array.isArray(sections)) { insert(sections); if (typeof buildHome === 'function') buildHome(); } } catch (e) { }
})();

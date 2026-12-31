// analytics.js - visitor counter + optional page analytics.
//
// 1) COUNTER (hamesha chalu): Abacus ka free counter. Koi account nahi, koi key
//    nahi, koi cookie nahi. Sirf ek GET request jati hai jismein sirf counter ka
//    naam hota hai — na IP bhejte hain, na koi ID, na page ka URL.
//    Test: GET https://abacus.jasoncameron.dev/get/vikashtirkey/kundlividya-visits
//    Badhana: GET .../hit/vikashtirkey/kundlividya-visits
//
// 2) PAGE ANALYTICS (optional): Cloudflare Web Analytics / Plausible / GoatCounter.
//    Jab tak CONFIG.site khali hai, yeh kuch nahi bhejta.

/* ---------------- counter ---------------- */

const COUNTER = {
  enabled: true,
  base: 'https://abacus.jasoncameron.dev',
  namespace: 'vikashtirkey',
  siteKey: 'kundlividya-visits',
  // page → apna counter, taaki pata chale kaunse page par log aate hain
  pageKeys: [
    ['/kundli.html', 'kundlividya-kundli'],
    ['/report.html', 'kundlividya-report'],
    ['/rashifal.html', 'kundlividya-rashifal'],
  ],
};

function counterHit(key) {
  if (!COUNTER.enabled || !key) return;
  // Do Not Track ka aadar karein
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.msDoNotTrack === '1') return;
  const url = `${COUNTER.base}/hit/${COUNTER.namespace}/${encodeURIComponent(key)}`;
  try {
    // fire-and-forget: kabhi await nahi, kabhi error nahi dikhata
    fetch(url, { mode: 'cors', cache: 'no-store', keepalive: true, referrerPolicy: 'no-referrer' })
      .catch(() => {});
  } catch (e) { /* counter kabhi site na tode */ }
}

function countPageView() {
  counterHit(COUNTER.siteKey);
  const path = location.pathname;
  for (const [suffix, key] of COUNTER.pageKeys) {
    if (path.endsWith(suffix)) { counterHit(key); break; }
  }
}

if (COUNTER.enabled) {
  // Page load poora hone ke baad bhejein, taaki speed par koi asar na pade.
  if (document.readyState === 'complete') countPageView();
  else window.addEventListener('load', countPageView, { once: true });
}

// WhatsApp order button - kisi bhi page par (report.html, kundli.html, home).
// Analytics.js har page par load hota hai, isliye yeh listener sab jagah chalta hai.
document.addEventListener('click', (ev) => {
  const link = ev.target && ev.target.closest ? ev.target.closest('a[href*="wa.me"]') : null;
  if (link) counterHit('kundlividya-whatsapp-click');
}, { passive: true });

/* ---------------- optional page analytics ---------------- */

const CONFIG = {
  provider: 'cloudflare', // 'cloudflare' | 'plausible' | 'goatcounter' | ''
  site: '',               // <-- token / domain yahan
};

function loadCloudflare(token) {
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token, spa: false }));
  document.head.appendChild(s);
}

function loadPlausible(domain) {
  const s = document.createElement('script');
  s.defer = true;
  s.setAttribute('data-domain', domain);
  s.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(s);
}

function loadGoatcounter(code) {
  const s = document.createElement('script');
  s.async = true;
  s.setAttribute('data-goatcounter', `https://${code}.goatcounter.com/count`);
  s.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(s);
}

// Events: kundli bani, WhatsApp button daba, PDF save hua.
// Abacus par bhi alag counter banta hai, taaki number bina kisi account ke mile.
export function track(event, props = {}) {
  counterHit('kundlividya-' + String(event).replace(/_/g, '-'));
  if (!CONFIG.site) return;
  try {
    if (CONFIG.provider === 'plausible' && window.plausible) window.plausible(event, { props });
    if (CONFIG.provider === 'goatcounter' && window.goatcounter?.count) {
      window.goatcounter.count({ path: event, title: event, event: true });
    }
    // Cloudflare Web Analytics page views khud ginta hai; custom events ke liye
    // plausible ya goatcounter chunein.
  } catch (e) { /* counting kabhi site na tode */ }
}

if (CONFIG.site) {
  if (CONFIG.provider === 'cloudflare') loadCloudflare(CONFIG.site);
  else if (CONFIG.provider === 'plausible') loadPlausible(CONFIG.site);
  else if (CONFIG.provider === 'goatcounter') loadGoatcounter(CONFIG.site);
}

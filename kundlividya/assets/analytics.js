// analytics.js - halka, cookie-free visitor counter.
//
// Kuch bhi bhejne se pehle CONFIG bharna zaroori hai. Jab tak CONFIG.site khali
// hai, yeh file kuch nahi bhejti - site par koi request nahi jaati.
//
// Cloudflare Web Analytics (muft, cookie nahi, login/popup nahi):
//   1. dash.cloudflare.com -> Analytics & Logs -> Web Analytics -> Add a site
//   2. hostname: vikashtirkey.github.io
//   3. jo "token" mile use neeche CONFIG.site me daalein
//   4. node tools/build.mjs chala kar site phir banayein
//
// Plausible / GoatCounter bhi isi tarah lag sakte hain (neeche dekhein).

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

// Ek hi jagah se event bhejna: kundli bani, WhatsApp button daba, PDF save hua.
export function track(event, props = {}) {
  if (!CONFIG.site) return;
  try {
    if (CONFIG.provider === 'plausible' && window.plausible) window.plausible(event, { props });
    if (CONFIG.provider === 'goatcounter' && window.goatcounter?.count) {
      window.goatcounter.count({ path: event, title: event, event: true });
    }
    // Cloudflare Web Analytics sirf page views ginta hai (beacon khud bhejta hai).
    // Custom events ke liye plausible ya goatcounter chunein.
  } catch (e) { /* counting kabhi site na tode */ }
}

if (CONFIG.site) {
  if (CONFIG.provider === 'cloudflare') loadCloudflare(CONFIG.site);
  else if (CONFIG.provider === 'plausible') loadPlausible(CONFIG.site);
  else if (CONFIG.provider === 'goatcounter') loadGoatcounter(CONFIG.site);
}

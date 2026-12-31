# कुंडली विद्या — GitHub Pages पर डालने के तरीके

साइट पूरी तरह स्टैटिक है (HTML, CSS, JavaScript)। कोई सर्वर, डेटाबेस या बिल्ड सर्विस नहीं चाहिए।
पता बनेगा: **https://vikashtirkey.github.io/kundlividya/**

---

## 1. पहली बार (एक ही बार करना है)

### कदम 1 — GitHub पर repository बनाएँ

1. [github.com](https://github.com) पर `vikashtirkey` खाते से लॉगिन करें।
2. ऊपर दाईं ओर **+** → **New repository**।
3. नाम: `kundlividya` (ठीक यही, छोटे अक्षर, बीच में कोई स्पेस नहीं)।
4. **Public** चुनें (ज़रूरी है — नीचे "लाइसेंस" वाला हिस्सा पढ़ें)।
5. **Create repository** दबाएँ। README/`.gitignore` कुछ भी जोड़ें नहीं।

### कदम 2 — फ़ाइलें चढ़ाएँ

**तरीका क — बिना टर्मिनल (आसान):**

1. repository में **Add file → Upload files**।
2. इस फ़ोल्डर का **अंदर का सारा सामान** चुनकर चढ़ाएँ — `index.html`, `kundli.html`,
   `assets/`, `vendor/`, `rashi/`, `tools/` आदि।
   ⚠️ फ़ोल्डर को ही इस तरह चढ़ाने पर वह एक subfolder बन जाता है — तब साइट
   `.../kundlividya/kundlividya/` पर खुलेगी। `index.html` repository की जड़ (root) में होना चाहिए।
3. नीचे **Commit changes** दबाएँ।

**तरीका ख — टर्मिनल से (बेहतर, आगे अपडेट करना आसान):**

```bash
cd kundlividya          # इस फ़ोल्डर में आएँ जिसमें index.html है
git init
git add .
git commit -m "Kundli Vidya website"
git branch -M main
git remote add origin https://github.com/vikashtirkey/kundlividya.git
git push -u origin main
```

### कदम 3 — Pages चालू करें

1. repository → **Settings** → बाएँ मेन्यू में **Pages**।
2. **Source**: `Deploy from a branch`।
3. **Branch**: `main`, फ़ोल्डर `/ (root)` → **Save**।
4. 1–2 मिनट रुकें, फिर पेज रीफ़्रेश करें। ऊपर हरा संदेश आएगा:
   *Your site is live at https://vikashtirkey.github.io/kundlividya/*

### कदम 4 — जाँचें

फ़ोन पर ये चारों खोलकर देखें:

- [ ] `https://vikashtirkey.github.io/kundlividya/` — होम पेज खुलता है
- [ ] कुंडली बनाएँ → तारीख, समय, शहर → नतीजा दिखता है
- [ ] आज का राशिफल → बारहों राशियाँ दिखती हैं
- [ ] WhatsApp वाला बटन सही नंबर पर संदेश खोलता है

---

## 2. आगे कुछ बदलना हो तो

फ़ाइल बदलें → commit → push। Pages 1–2 मिनट में खुद अपडेट हो जाता है।

```bash
git add .
git commit -m "kya badla"
git push
```

**अगर पेज का टेक्स्ट बदलना है** (जैसे रिपोर्ट की कीमत, संपर्क, रिफंड नीति):
पेज बने हुए हैं `tools/build.mjs` से। दो तरीके हैं —

- **आसान:** सीधे `index.html`, `report.html`, `trust.html` वगैरह में टेक्स्ट बदल दें।
  अगली बार `node tools/build.mjs` चलाने पर वह बदलाव मिट जाएगा, इसलिए याद रखें।
- **सही:** `tools/build.mjs` में टेक्स्ट बदलें, फिर:
  ```bash
  node tools/build.mjs
  ```
  (कंप्यूटर पर Node.js चाहिए।) यह सारे पेज फिर से बना देगा।

**WhatsApp नंबर बदलना है?** `tools/build.mjs` में सबसे ऊपर `const WA = '918797030805';`
बदलें और `node tools/build.mjs` चलाएँ।

**UPI ID या रकम बदलनी है?** `tools/build.mjs` में `UPI_ID`, `UPI_NAME`, `UPI_AMOUNT` बदलें।
ध्यान रखें: **QR कोड की फ़ाइल (`assets/upi-qr.svg`) अलग से बनी है** और उसमें रकम भरी हुई है।
रकम बदलने पर QR फिर बनाना पड़ेगा — तब बता दें, नया QR बना दिया जाएगा
(या `npx qrcode -o assets/upi-qr.svg "upi://pay?pa=<ID>&pn=<नाम>&am=<रकम>&cu=INR"`)।

**राशिफल की तालिका (moon-table.json) कब तक चलेगी?** 2 अप्रैल 2031 तक। उससे पहले एक बार:

```bash
node tools/gen-moon-table.mjs
```

यह अगले ~4 साल की तालिका फिर बना देगा। (इसके लिए भी Node.js चाहिए।)

---

## 3. ध्यान रखने वाली बातें

- **`.nojekyll` फ़ाइल मत हटाइए।** इसके बिना GitHub कुछ फ़ोल्डर छिपा देता है और साइट टूट जाती है।
- **`vendor/` फ़ोल्डर मत हटाइए।** कुंडली का पूरा गणित उसी में है (Swiss Ephemeris, लगभग 2.8 MB)।
- **फ़ाइल को डबल-क्लिक करके (file:// से) नहीं खोलिए** — ब्राउज़र उस तरह गणना की लाइब्रेरी लोड नहीं करता।
  लोकल देखना हो तो उसी फ़ोल्डर में:
  ```bash
  python3 -m http.server 8000
  ```
  फिर ब्राउज़र में `http://localhost:8000`।
- **पहली बार खोलने पर लगभग 3 MB डाउनलोड होता है** (गणना की लाइब्रेरी)। 4G पर 3–6 सेकंड।
  उसके बाद ब्राउज़र उसे याद रखता है और कुंडली बिना इंटरनेट भी बन जाती है।

---

## 4. लाइसेंस (ज़रूरी बात)

गणना के लिए **Swiss Ephemeris** (swisseph-wasm) इस्तेमाल हुआ है। यह **AGPL-3.0** लाइसेंस के
अंतर्गत आता है। सीधी बात:

- साइट का सोर्स कोड **सार्वजनिक** रहना चाहिए (repo Public) — तब शर्त पूरी हो जाती है।
- अगर आगे कभी कोड **निजी (private)** करना हो, या ऐप में बंद करके बेचना हो, तो
  [Astrodienst](https://www.astro.com/swisseph/) से Swiss Ephemeris का व्यावसायिक लाइसेंस लेना पड़ेगा।
- पूरी जानकारी: `vendor/swisseph/LICENSE` और `vendor/NOTICE.md`।

बाकी साइट का कोड (HTML, CSS, JS, पेज) आपका है — उस पर कोई शर्त नहीं।

---

## 5. आगे क्या जोड़ा जा सकता है

- **Razorpay आने पर:** `report.html` में WhatsApp बटन की जगह Razorpay का payment button/link
  लगा दें, और `kundli.html` के `#order-link` की जगह वही लिंक। बाकी कुछ बदलने की ज़रूरत नहीं।
- **अपना डोमेन** (जैसे `kundlividya.in`): repository में `CNAME` नाम की फ़ाइल बनाकर उसमें
  डोमेन लिखें, DNS में CNAME रिकॉर्ड `vikashtirkey.github.io` पर भेजें, फिर
  Settings → Pages → Custom domain में डोमेन डालें। HTTPS का टिक अपने आप लग जाता है।
- **Google Search Console** में साइट जोड़ें और `sitemap.xml` जमा करें — राशिफल पेजों को
  खोज में आने में मदद मिलेगी।

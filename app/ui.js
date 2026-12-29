/* ============================================================
   ui.js v3 - 29 Dec 2026, 19:35 IST - 12 jyotishi + 15 prarthna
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

  function speak(t) { try { if (V && V.speak) V.speak(String(t)); } catch (e) {} }
  function stopSay() { try { if (V && V.stopSpeak) V.stopSpeak(); } catch (e) {} }
  function say(t) { try { if (typeof announce === 'function') announce(String(t)); } catch (e) {} }
  function box(id) { try { if (typeof el === 'function') return el(id); } catch (e) {} return document.getElementById(id); }

  /* ---------- din ka beej: ek hi din, ek hi sawaal par ek hi jawab ---------- */
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function pick(arr, seed) { return arr[seed % arr.length]; }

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
    parts.push(pick(jy.hello, seed));
    parts.push(t ? pick(t.lines, seed >>> 3) : pick(GENERAL, seed >>> 3));
    if (!short) {
      parts.push(pick(TIME, seed >>> 5));
      parts.push(pick(UPAY, seed >>> 7));
      if (t && t.care) parts.push(t.care);
    }
    parts.push(pick(jy.close, seed >>> 9));
    if (!short) parts.push(DISCLAIMER);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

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
    current = id; returnTo = JY_SECTION;
    var jy = jyById(id);
    var name = jy ? jy.name : 'चारों ज्योतिषी';
    showText(name, '');
    say(name + ' तैयार हैं। अपना सवाल लिखो, फिर भेजो बटन दबाओ। नीचे की आवाज़ वाले बटन से बोलकर भी पूछ सकते हो।');
    setTimeout(function () { var i = box('askInput'); if (i) { try { i.focus(); } catch (e) {} } }, 300);
  }

  function openMantra(idx) {
    var m = MANTRAS[idx];
    if (!m) return;
    current = null; returnTo = PRARTHNA_SECTION;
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

  JY_SECTION.groups[0].items = [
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

  var prayItems = MANTRAS.map(function (m, i) {
    return { name: m.name, id: 'jm' + i, kind: 'jy4mantra', at: i };
  });
  prayItems.push({ name: 'सब ज्योतिषियों की प्रार्थना', id: 'jmall', kind: 'jy4allpray' });
  PRARTHNA_SECTION.groups[0].items = prayItems;

  function insertSections(arr) {
    if (!Array.isArray(arr)) return arr;
    var i, at = -1;
    for (i = arr.length - 1; i >= 0; i--) if (arr[i] === JY_SECTION || arr[i] === PRARTHNA_SECTION) arr.splice(i, 1);
    for (i = 0; i < arr.length; i++) if (arr[i] && arr[i].name === 'Rashifal') at = i;
    if (at < 0) for (i = 0; i < arr.length; i++) if (arr[i] && arr[i].name === 'Panchang') at = i;
    if (at < 0) at = arr.length - 1;
    arr.splice(at + 1, 0, JY_SECTION, PRARTHNA_SECTION);
    return arr;
  }

  try {
    if (typeof arrange === 'function' && !arrange.jy4Wrapped) {
      var origArrange = arrange;
      var wrapped = function (l) { return insertSections(origArrange(l)); };
      wrapped.jy4Wrapped = true;
      window.arrange = wrapped;
    }
  } catch (e) {}
  try { if (typeof sections !== 'undefined' && Array.isArray(sections)) { insertSections(sections); if (typeof buildHome === 'function') buildHome(); } } catch (e) {}

  /* ---------- seedha button hook (agar app ka select badalna kaam na kare) ---------- */
  function itemByName(name) {
    var all = JY_SECTION.groups[0].items.concat(PRARTHNA_SECTION.groups[0].items);
    for (var i = 0; i < all.length; i++) if (all[i].name === name) return all[i];
    return null;
  }
  function handleItem(it) {
    if (!it) return false;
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
    if (typeof view === 'function' && !view.jy4Wrapped) {
      var origView = view;
      var viewWrapped = function (s, g, r) {
        var out = origView.apply(this, arguments);
        try { if (s === JY_SECTION || s === PRARTHNA_SECTION) hookButtons(); } catch (e) {}
        return out;
      };
      viewWrapped.jy4Wrapped = true;
      window.view = viewWrapped;
    }
  } catch (e) {}

  /* ---------- click handling ---------- */
  try {
    if (typeof select === 'function' && !select.jy4Wrapped) {
      var origSelect = select;
      var selWrapped = function (i) {
        try {
          var it = (typeof list !== 'undefined' && list) ? list[i] : null;
          if (it && it.kind && String(it.kind).indexOf('jy4') === 0) {
            if (it.kind === 'jy4ask') { openAskFor(it.who); return; }
            if (it.kind === 'jy4pray') { current = null; if (typeof view === 'function') view(PRARTHNA_SECTION, null); say('प्रार्थना और मंत्र। जो सुनना हो, उस पर दो बार टैप करो।'); return; }
            if (it.kind === 'jy4mantra') { openMantra(it.at); return; }
            if (it.kind === 'jy4allpray') { allFourPray(); return; }
            if (it.kind === 'jy4help') {
              var h = 'यहाँ बारह ज्योतिषी हैं। हर नाम के आगे लिखा है कि वह किस विषय का है - जैसे नौकरी, पैसा, शादी, सेहत। जिससे पूछना हो उसे चुनो, फिर अपना सवाल लिखो या बोलकर पूछो और भेजो दबाओ। जवाब अपने आप बोला जाएगा। दोबारा सुनने के लिए जवाब सुनो बटन दबाओ। सब ज्योतिषियों से पूछो चुनने पर चार ज्योतिषी जवाब देंगे। प्रार्थना और मंत्र में पंद्रह मंत्र और आरतियाँ हैं। जवाब आस्था और मनोरंजन के लिए हैं, असली भविष्यवाणी नहीं।';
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
      selWrapped.jy4Wrapped = true;
      window.select = selWrapped;
    }
  } catch (e) {}

  /* ---------- sawaal ka jawab ---------- */
  try {
    if (typeof askSend === 'function' && !askSend.jy4Wrapped) {
      var origAskSend = askSend;
      var sendWrapped = function (text) {
        if (!current) return origAskSend.apply(this, arguments);
        var q = String(text || '').trim();
        var inp = box('askInput');
        if (inp && q) inp.value = q;
        if (!q) { say('पहले अपना सवाल लिखो या बोलकर भरो, फिर भेजो दबाओ।'); return; }
        var a = box('askAnswer');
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
        var ans = answerFor(q, jy, false);
        if (a) a.textContent = ans;
        say(jy.name + ' का जवाब सुनो।');
        speak(ans);
      };
      sendWrapped.jy4Wrapped = true;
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
      say(returnTo === PRARTHNA_SECTION ? 'बंद। तुम वापस प्रार्थना और मंत्र में हो।' : 'बंद। तुम वापस चार ज्योतिषी में हो।');
    };
  } catch (e) {}

  window.jy4 = { version: '1.0', personas: JY.map(function (j) { return j.id; }), answerFor: answerFor };
})();

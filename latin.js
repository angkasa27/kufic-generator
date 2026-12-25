// Latin to Arabic letters, by rules. It respells, it does not translate.
// Looks a word up first; otherwise guesses from how Indonesian ('id') or English ('en') spells sounds.
(() => {
  // spellings = Arabic | other possible Arabic. Spaces, hyphens, apostrophes and doubled letters are ignored.
  const WORDS = `
ramadan kareem, ramadhan karim, ramadhan kareem = رمضان كريم
ramadan mubarak, ramadhan mubarak = رمضان مبارك
eid mubarak, ied mubarak, id mubarak = عيد مبارك
idul fitri, eid al fitr, eid ul fitr, iedul fitri = عيد الفطر
idul adha, eid al adha, eid ul adha, iedul adha = عيد الأضحى
assalamualaikum, assalamu alaykum, assalamu alaikum = السلام عليكم
salam alaikum, salam alaykum = سلام عليكم
waalaikumsalam, waalaikumussalam, wa alaykum assalam = وعليكم السلام
bismillah = بسم الله
bismillahirrahmanirrahim = بسم الله الرحمن الرحيم
alhamdulillah = الحمد لله
alhamdulillahi rabbil alamin, alhamdulillahirabbilalamin = الحمد لله رب العالمين
subhanallah = سبحان الله
allahu akbar = الله أكبر
astaghfirullah, astagfirullah = أستغفر الله
insyaallah, inshallah, insha allah = إن شاء الله
masyaallah, mashallah, masha allah = ما شاء الله
la ilaha illallah, laa ilaaha illallah = لا إله إلا الله
barakallah = بارك الله
barakallahu fik, barakallahu fiik = بارك الله فيك
jazakallah khair, jazakallahu khairan, jazakallah khairan = جزاك الله خيرا
rasulullah = رسول الله
husnul khatimah, husnul khotimah = حسن الخاتمة
allah = الله
ramadan, ramadhan, romadhon = رمضان
mubarak = مبارك
kareem, karim = كريم
karima, karimah = كريمة
salam = سلام
islam = إسلام
iman = إيمان
ihsan = إحسان
sabar, sabr = صبر
syukur, shukr = شكر
ikhlas = إخلاص
takwa, taqwa = تقوى
hijrah, hijra = هجرة
nur, noor, nour = نور
nurul = نورول
sholat, shalat, salat, salah = صلاة
zakat, zakah = زكاة
haji = حاج
hajj = حج
quran, al quran = القرآن | قرآن
fatihah, fatiha = فاتحة
barakah, baraka, berkah, barokah = بركة
rahmah, rahma = رحمة
rahmat = رحمة | رحمت
hidayah = هداية
hidayat = هدايت | هداية
doa, dua = دعاء
masjid = مسجد
jannah = جنة
syahadat, shahada, shahadah = شهادة
sunnah, sunna = سنة
habibi = حبيبي
akhlak, akhlaq = أخلاق
tawakal, tawakkul = توكل
istiqomah, istiqamah = استقامة
aamiin, ameen = آمين | أمين
amin = أمين | آمين
muhammad, mohammed, mohammad, mohamed, mohamad = محمد
ahmad, ahmed, achmad, akhmad = أحمد
mahmud, mahmoud = محمود
hamid = حميد | حامد
ali = علي
umar, omar = عمر
usman, utsman, uthman, othman = عثمان
abu = أبو
abu bakar, abu bakr = أبو بكر
hasan, hassan = حسن
husain, husein, hussein, hussain = حسين
ibrahim = إبراهيم
ismail = إسماعيل
ishak, ishaq = إسحاق
yakub, yaqub, yaqoub = يعقوب
yusuf, yousef, yusof = يوسف
musa = موسى
harun, haroun = هارون
daud, dawud, dawood = داود
sulaiman, suleiman, sulaeman = سليمان
yunus = يونس
isa = عيسى
nuh = نوح
adam = آدم
idris = إدريس
zakaria, zakariya = زكريا
yahya = يحيى
fatimah, fatima, fathimah = فاطمة
aisyah, aisha, aisya, ayesha = عائشة
khadijah, khadija, khodijah = خديجة
maryam, mariam = مريم
zainab, zaynab = زينب
hafsah, hafsa = حفصة
safiyah, safiya, shafiyah = صفية
asiyah, asiya = آسية
sarah, sara = سارة
hana = هناء | هانا
hannah = حنة | هانا
hawa = حواء
nadia, nadya = نادية | ناديا
laila, layla, leila = ليلى
siti = سيتي | ستي
rizki, rizky, rizqi, rizqy = رزقي
ridho, ridha, rida = رضا
reza = رضا | ريزا
fajar, fajr = فجر
farhan = فرحان
fauzan = فوزان
fauzi, fawzi = فوزي
taufik, taufiq, tawfiq = توفيق
iqbal, ikbal = إقبال
irfan = عرفان
ilham = إلهام
imam = إمام
aminah, amina = آمنة | أمينة
amir, ameer = أمير
amirah, amira = أميرة
anisa, anisah = أنيسة
annisa, nisa = نساء | أنيسة
aziz = عزيز
azizah, aziza = عزيزة
bilal = بلال
faisal, faysal = فيصل
fahmi = فهمي
fikri = فكري
firdaus, firdaws = فردوس
hadi = هادي
hakim, hakeem = حكيم
halimah, halima = حليمة
hamzah, hamza = حمزة
hanif = حنيف
haris, harith = حارث
hilal = هلال
huda = هدى
husna = حسنى
jamal = جمال
jalal = جلال
jamilah, jamila = جميلة
kamal = كمال
kamila, kamilah = كاملة | كميلة
khalid, khaled = خالد
khalil = خليل
latif, lathif = لطيف
latifah, lathifah, latifa = لطيفة
lutfi, luthfi = لطفي
lukman, luqman = لقمان
malik = مالك
mansur = منصور
maruf = معروف
numan = نعمان
miftah = مفتاح
mukhlis = مخلص
munir = منير
mustafa, mustofa, musthofa = مصطفى
nabil = نبيل
nabilah, nabila = نبيلة
najwa = نجوى
naufal, nawfal = نوفل
qadir, kadir = قادر
rahman = رحمن
rahim, raheem = رحيم
rasyid, rashid = رشيد | راشد
raihan, rayhan = ريحان
rafiq, rofiq = رفيق
rania = رانيا
said, saeed = سعيد
saif, syaif = سيف
salim = سالم | سليم
salma = سلمى
salman = سلمان
salwa = سلوى
samira, samirah = سميرة
sofia, sophia = صوفيا
soleh, sholeh, saleh, shaleh, salih = صالح
syarif, sharif = شريف
syarifah, sharifa = شريفة
syams, shams = شمس
syifa, shifa = شفاء
tariq, thariq, tarik = طارق
taha, thaha = طه
umi, ummi = أمي
wahid = واحد | وحيد
wahyu = وحي | واهيو
yasin, yaseen = ياسين
yasmin, yasmine, jasmine = ياسمين
zahra = زهراء | زهرة
zaid, zayd = زيد
zain, zayn = زين
zaki = زكي
zulfikar, zulfiqar = ذو الفقار
zulkifli = ذو الكفل
abd = عبد
abdullah, abdallah = عبد الله
anwar = أنور
akbar = أكبر
arif, arief = عارف
asma = أسماء
khatimah, khotimah = خاتمة
khair, khoir = خير
fath = فتح
siraj = سراج
badr = بدر
fakhr, fachr = فخر
shalah = صلاح
izz = عز
burhan = برهان
din, deen = دين
bin = بن
binti, bint = بنت
indah = إنداه
indonesia = إندونيسيا
jakarta = جاكرتا
java, jawa = جاوة
sumatra, sumatera = سومطرة
aceh = آتشيه
malaysia = ماليزيا
makkah, mekah, mecca = مكة
madinah, medina = المدينة
john = جون
michael = مايكل
david = ديفيد | داود
james = جيمس
william = ويليام
emma = إيما
daniel = دانيال
george = جورج
anna = آنا
mary = ماري
maria = ماريا
alex = أليكس
alexander = ألكسندر
robert = روبرت
thomas = توماس
joseph = جوزيف | يوسف
elizabeth = إليزابيث
emily = إيميلي
jessica = جيسيكا
jennifer = جينيفر
christopher = كريستوفر
charlotte = شارلوت
olivia = أوليفيا
oliver = أوليفر
noah = نوح | نوا
peter = بيتر
charles = تشارلز
jacob = جاكوب | يعقوب
london = لندن
america = أمريكا
england = إنجلترا
`;
  const once = s => s.replace(/(.)\1+/g, '$1');
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘ʻʼ`´]/g, "'");
  const exact = s => once(plain(s).replace(/[^a-z]/g, ''));
  // Spelling habits that rarely change the word: Fathimah = Fatima, Syarif = Sharif, Khalied = Khalid
  const loose = s => once(exact(plain(s).replace(/oo|ou|oe/g, 'u').replace(/ee|ie(?=[a-z])/g, 'i').replace(/sy/g, 'sh').replace(/ph|v/g, 'f')
    .replace(/dh/g, 'd').replace(/dz/g, 'z').replace(/th/g, 't').replace(/q/g, 'k').replace(/y\b/g, 'i').replace(/h\b/g, '').replace(/o/g, 'u')));
  const byExact = new Map(), byLoose = new Map();
  const put = (map, k, list) => map.set(k, [...new Set([...(map.get(k) || []), ...list])]);
  for (const row of WORDS.trim().split('\n')) {
    const [keys, vals] = row.split(' = ').map((s, i) => s.split(i ? ' | ' : ', '));
    for (const k of keys) { put(byExact, exact(k), vals); put(byLoose, loose(k), vals); }
  }

  const SOUNDS = {
    id: { ngg: 'نغ', ng: 'نغ', ny: 'ني', sy: 'ش', kh: 'خ', ch: 'خ', gh: 'غ', dh: 'ض', dz: 'ذ', th: 'ط', ts: 'ث', sh: 'ص', zh: 'ظ', dj: 'ج', tj: 'تش', ph: 'ف', ck: 'ك', c: 'تش', g: 'غ', "'": 'ع' },
    en: { tch: 'تش', sh: 'ش', ch: 'تش', th: 'ث', kh: 'خ', gh: 'غ', ph: 'ف', ck: 'ك', dz: 'ذ', dh: 'ض', qu: 'كو', wh: 'و', dg: 'ج', ng: 'نغ', c: 'ك', g: 'غ', "'": '' },
    both: { b: 'ب', d: 'د', f: 'ف', h: 'ه', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', p: 'ب', q: 'ق', r: 'ر', s: 'س', t: 'ت', v: 'ف', w: 'و', x: 'كس', y: 'ي', z: 'ز' },
  };
  const VOWELS = {
    id: { aa: 'ا', ii: 'ي', uu: 'و', oe: 'و', ai: 'اي', au: 'او', ei: 'ي', a: 'ا', i: 'ي', u: 'و', o: 'و', e: 'ي' },
    en: { ee: 'ي', ea: 'ي', oo: 'و', ou: 'و', oa: 'و', ie: 'ي', ei: 'ي', ai: 'ي', au: 'و', ow: 'و', aw: 'و', ay: 'اي', ey: 'ي', a: 'ا', i: 'ي', u: 'و', o: 'و', e: 'ي' },
  };
  // Letters Latin cannot tell apart, offered as alternatives
  const OTHER = {
    id: { k: ['ق'], h: ['ح'], s: ['ص'], sh: ['ش'], t: ['ط'], d: ['ض'], dh: ['ظ', 'د'], th: ['ث', 'ت'], z: ['ذ', 'ظ'], g: ['ج'], ts: ['تس'] },
    en: { k: ['ق'], c: ['ق'], h: ['ح'], s: ['ص', 'ز'], t: ['ط'], d: ['ض'], th: ['ذ', 'ت'], z: ['ذ', 'ظ'], g: ['ج'], ch: ['ش', 'ك'] },
  };

  function tokens(w, lang) {
    const out = [], cons = { ...SOUNDS.both, ...SOUNDS[lang] }, vow = VOWELS[lang];
    for (let i = 0; i < w.length;) {
      let hit;
      for (const n of [3, 2, 1]) {
        const s = w.slice(i, i + n);
        if (s.length === n && (s in vow || s in cons)) { hit = { s, v: s in vow, ar: vow[s] ?? cons[s] }; break; }
      }
      if (!hit) { i++; continue; }
      // English ay/ey/ow/aw before a vowel are vowel + consonant: Maya, Owen
      if (lang === 'en' && hit.v && /[yw]$/.test(hit.s) && /[aeiou]/.test(w[i + 2] || '')) hit = { s: hit.s[0], v: true, ar: vow[hit.s[0]] };
      out.push(hit);
      i += hit.s.length;
    }
    return out;
  }

  function guess(word, lang) {
    let w = plain(word).replace(/[^a-z']/g, '').replace(/^'+|'+$/g, '').replace(/([^aeiou])\1+/g, '$1');
    let magic = '', er = false;
    if (lang === 'en') {
      w = w.replace(/ch(?=[rl])/g, 'k').replace(/(.)ce$/, '$1se').replace(/([aeiourn])ge$/, '$1je');
      // Kate, Mike: the last e is silent and lengthens the vowel before it
      const m = w.match(/^(.*?)([aiou])([^aeiouy]|th|sh|ch)e$/);
      if (m && w.length > 3) { magic = m[2]; w = w.slice(0, -1); } else if (/[aeiouy].*[^aeiou]e$/.test(w)) w = w.slice(0, -1);
      w = w.replace(/e(r|n)$/, (m0, c, at) => /[aeiouy]/.test(w.slice(0, at)) ? (er = true, c) : m0);
    }
    const t = tokens(w, lang), vowels = t.filter(x => x.v), last = t.length - 1;
    const closed = i => { let n = 0, j = i + 1; for (; j < t.length && !t[j].v; j++) n++; if (er && j === t.length) return false; return n > 1 || (n === 1 && i + 1 === last); };
    const build = ({ swap = {}, short = false, end } = {}) => {
      let s = '';
      t.forEach((x, i) => {
        let a = swap[x.s] ?? x.ar;
        if (x.v) {
          if (magic && x === vowels.at(-1)) a = { a: 'ي', i: vowels.length > 1 ? 'ي' : 'اي', o: 'و', u: 'و' }[magic];
          if (x.s === 'e' && closed(i)) a = '';
          if (lang === 'en' && x.s === 'ai' && i === last) a = 'اي';
          if (i === 0) a = a[0] === 'ا' ? (x.s === 'aa' ? 'آ' : 'أ') + a.slice(1) : a[0] === 'و' ? 'أو' : 'إ' + (closed(0) ? '' : a);
          else if (short && i !== last && x.s.length === 1) a = '';
          if (a[0] === 'ي' && s.at(-1) === 'ي') a = a.slice(1); // nyi, ie
        } else if (lang === 'en') {
          const next = t[i + 1]?.s[0] || '';
          if (x.s === 'c' && /[eiy]/.test(next)) a = 'س';
          if (x.s === 'g' && !swap.g && /[eiy]/.test(next)) a = 'ج';
          if (x.s === 'y' && i && i < last && !t[i + 1].v && (t[i + 2]?.v || er)) a = 'اي'; // Tyler
        }
        s += a;
      });
      const ah = /ah$/.test(w), a = /a$/.test(w);
      if (t.length > 2 && ah) s = s.slice(0, -2) + (end ?? (lang === 'id' ? 'ة' : 'ا'));
      else if (t.length > 2 && a && end) s = s.slice(0, -1) + end;
      return s;
    };
    // Written-out vowels first; spellings that leave them out go last
    const list = [build()], bare = [build({ short: true })];
    if (/ah?$/.test(w)) for (const end of ['ة', 'ا', 'اه']) list.push(build({ end }));
    for (const x of t) for (const swap of OTHER[lang][x.s] || []) { list.push(build({ swap: { [x.s]: swap } })); bare.push(build({ swap: { [x.s]: swap }, short: true })); }
    return [...new Set([...list, ...bare])].filter(Boolean).slice(0, 14);
  }

  const the = list => list.map(o => /^ال/.test(o) ? o : 'ال' + o);
  const mix = (a, b, f) => ({ options: [...new Set(a.options.flatMap(x => b.options.map(y => f(x, y))))].slice(0, 14), known: a.known && b.known });

  function word(w, lang) {
    const k = exact(w), hit = byExact.get(k);
    if (hit) return { options: hit, known: true };
    const def = s => { const v = byExact.get(s); return v && { options: v, known: true }; };
    // Abdulaziz, Abdurrahman, Nuruddin
    const abd = k.match(/^abdu(.{3,})$/)?.[1], din = k.match(/^(.{2,})ud+in$/)?.[1];
    const name = abd && (def(abd) || (abd[0] === 'l' && def(abd.slice(1))));
    if (name) return { options: the(name.options).map(o => 'عبد ' + o), known: true };
    if (din && def(din)) return { options: def(din).options.map(o => o + ' الدين'), known: true };
    const near = k.length > 2 && byLoose.get(loose(w)), own = guess(w, lang);
    return { options: near ? [...new Set([...near, ...own])] : own, known: false };
  }

  // -> lines of { latin, options, known }. The first option is the suggestion.
  function convert(text, lang) {
    return plain(text).split('\n').map(line => {
      // al-Fatihah, Ar-Rahman: keep the article with its word
      const ws = line.replace(/\b(a[a-z]{1,2})-(?=[a-z])/g, (m, a) => a === 'al' ? 'al ' : m).split(/\s+/).map(w => w.replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '')).filter(Boolean), out = [];
      for (let i = 0; i < ws.length;) {
        let n = Math.min(6, ws.length - i), hit;
        for (; n > 1; n--) {
          if (!ws.slice(i, i + n).every(x => /[a-z]/.test(x))) continue;
          const s = ws.slice(i, i + n).join('');
          hit = byExact.get(exact(s)) || (exact(s).length > 7 && byLoose.get(loose(s)));
          if (hit) break;
        }
        if (hit) { out.push({ latin: ws.slice(i, i + n).join(' '), options: hit, known: true }); i += n; continue; }
        const w = ws[i], next = ws[i + 1], article = w.match(/^(a[a-z]{1,2})-(.+)$/);
        const link = next && w.match(/^(.{2,}?)u([a-z]{1,2})$/); // Nurul Huda, Abdus Salam
        if (/^\d+$/.test(w)) { out.push({ latin: w, options: [w], known: true }); i++; }
        else if (article && article[2].startsWith(article[1].slice(1))) { const u = word(article[2], lang); out.push({ latin: w, options: the(u.options), known: u.known }); i++; }
        else if (w === 'al' && next) { const u = word(next, lang); out.push({ latin: 'al ' + next, options: the(u.options), known: u.known }); i += 2; }
        else if (link && byExact.has(exact(link[1])) && (link[2] === 'l' || next.startsWith(link[2]))) {
          const a = { options: byExact.get(exact(link[1])).slice(0, 1), known: true }, b = word(next, lang);
          out.push({ latin: w + ' ' + next, ...mix(a, { ...b, options: the(b.options) }, (x, y) => x + ' ' + y) }); i += 2;
        } else {
          for (const part of w.split('-').filter(Boolean)) { const u = word(part, lang); if (u.options.length) out.push({ latin: part, ...u }); }
          i++;
        }
      }
      return out;
    });
  }

  const api = { convert, all: [...new Set([...byExact.values()].flat())] };
  if (typeof module !== 'undefined') module.exports = api; else window.Latin = api;
})();

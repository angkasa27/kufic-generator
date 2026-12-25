import assert from 'node:assert';
import { test } from 'vitest';
import * as K from '../src/lib/kufic.js';
import * as L from '../src/lib/latin.js';

const first = (t, lang) => L.convert(t, lang).map(l => l.map(u => u.options[0]).join(' ')).join('\n');

test('names and phrases get the expected first spelling', () => {
  const fails = [];
  const is = (lang, t, want) => { const got = first(t, lang); if (got !== want) fails.push(`${lang} ${t}: got ${got}, want ${want}`); };
  const both = (t, want) => { is('id', t, want); is('en', t, want); };
  both('Ramadan Kareem', 'رمضان كريم'); both('RAMADHAN KARIM!', 'رمضان كريم'); both('Eid Mubarak', 'عيد مبارك');
  both("Assalamu'alaikum", 'السلام عليكم'); both('insya Allah', 'إن شاء الله'); both('In sha Allah', 'إن شاء الله'); both('Astaghfirullah', 'أستغفر الله');
  both('Muhammad\nFatimah', 'محمد\nفاطمة'); both('Nurul Huda', 'نور الهدى'); both('Abdul Hakim', 'عبد الحكيم'); both('Abdurrahman', 'عبد الرحمن'); both('Abdul Rahman', 'عبد الرحمن');
  both('Abdulaziz', 'عبد العزيز'); both('Abdul Latif', 'عبد اللطيف'); both('Abdullatif', 'عبد اللطيف'); both('Abdus Salam', 'عبد السلام'); both('Nuruddin', 'نور الدين'); both('Syamsuddin', 'شمس الدين');
  both('al-Fatihah', 'الفاتحة'); both('Ar-Rahman', 'الرحمن'); both('Ali bin Abu Bakar', 'علي بن أبو بكر');
  // the same letters read differently in each language
  is('id', 'Shabrina', 'صابرينا'); is('en', 'Shabrina', 'شابرينا');
  is('id', 'Cahya', 'تشاهيا'); is('en', 'Cara', 'كارا'); is('en', 'Cindy', 'سيندي'); is('id', 'Syakira', 'شاكيرا');
  is('id', 'Angkasa', 'أنغكاسا'); is('id', 'Budi', 'بودي'); is('id', 'Dewi', 'ديوي'); is('id', 'Bambang', 'بامبانغ'); is('id', 'Anggun', 'أنغون');
  is('id', 'Joko', 'جوكو'); is('id', 'Soekarno', 'سوكارنو'); is('id', 'Eka', 'إيكا'); is('id', 'Agus', 'أغوس'); is('id', 'Hendra', 'هندرا'); is('id', 'Intan', 'إنتان');
  is('en', 'Kate', 'كيت'); is('en', 'Mike', 'مايك'); is('en', 'Luke', 'لوك'); is('en', 'Ashley', 'أشلي'); is('en', 'Philip', 'فيليب'); is('en', 'Tyler', 'تايلر'); is('en', 'Maya', 'مايا'); is('en', 'Ben', 'بن');
  is('id', 'Budi-Budi Ali', 'بودي بودي علي'); is('en', 'Steven', 'ستيفن'); is('id', 'Ali 99', 'علي 99');
  is('en', 'Christine', 'كريستين'); is('en', 'Caroline', 'كارولين'); is('en', 'Grace', 'غريس'); is('en', 'Stephanie', 'ستيفاني'); is('id', 'Stephanie', 'ستيفاني'); is('id', 'Jackson', 'جاكسون'); is('en', 'Dzikri', 'ذيكري');
  assert.deepEqual(fails, []);
});

test('says whether a word is known and offers other spellings', () => {
  assert(L.convert('Muhammad', 'id')[0][0].known && !L.convert('Budi', 'id')[0][0].known);
  assert(L.convert('Taufan', 'id')[0][0].options.length > 1);
  // vowels written out come before vowels left out
  const ang = L.convert('Angkasa', 'id')[0][0].options;
  assert.equal(ang[0], 'أنغكاسا'); assert(ang.indexOf('أنغكسا') > ang.indexOf('أنغكاصا') && ang.indexOf('أنغكاصا') > 0);
});

test('everything it can suggest can be drawn', () => {
  const odd = [...L.all, ...['Zhafira', "Ma'ruf", 'Xavier', 'Quincy', 'Tjokro', 'Nyoman', 'Thoriq', 'Dzaki', 'Phoebe', 'Aaliyah', 'Iin', 'O\'Brien'].flatMap(w => ['id', 'en'].flatMap(l => L.convert(w, l).flat().flatMap(u => u.options)))];
  for (const o of odd) assert(o && !K.generate(o, { tries: 1 }).bad.length, `cannot draw ${o}`);
});

test('odd input does not break it', () => {
  for (const junk of ['', '  ', '-', "'", '--a', '!!!', 'a-', 'al', 'é', 'مرحبا', '2026', 'Al-', 'x-y-z']) L.convert(junk, 'id');
});

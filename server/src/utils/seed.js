const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const https = require('https');

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const QuranData = require('../models/QuranData');
const Hadith = require('../models/Hadith');
const config = require('../config/index');
const { fetchAllHadithData } = require('./fetchHadithData');

const TRANSLATION_CACHE = {};

async function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function fetchTranslations() {
  try {
    console.log('Fetching English translations from API...');
    const enResp = await fetchJson('https://api.alquran.cloud/v1/quran/en.asad');
    const enSurahs = enResp?.data?.surahs || [];
    console.log(`  Got ${enSurahs.length} surahs of English translation`);

    for (const s of enSurahs) {
      const sn = s.number;
      for (const a of s.ayahs) {
        const key = `${sn}-${a.number}`;
        if (!TRANSLATION_CACHE[key]) TRANSLATION_CACHE[key] = {};
        TRANSLATION_CACHE[key].translationEn = a.text;
      }
    }
  } catch (err) {
    console.log('  English translation fetch failed (will use empty):', err.message);
  }

  try {
    console.log('Fetching Urdu translations from API...');
    const urResp = await fetchJson('https://api.alquran.cloud/v1/quran/ur.ahmedali');
    const urSurahs = urResp?.data?.surahs || [];
    console.log(`  Got ${urSurahs.length} surahs of Urdu translation`);

    for (const s of urSurahs) {
      const sn = s.number;
      for (const a of s.ayahs) {
        const key = `${sn}-${a.number}`;
        if (!TRANSLATION_CACHE[key]) TRANSLATION_CACHE[key] = {};
        TRANSLATION_CACHE[key].translationUr = a.text;
      }
    }
  } catch (err) {
    console.log('  Urdu translation fetch failed (will use empty):', err.message);
  }

  console.log(`Cached ${Object.keys(TRANSLATION_CACHE).length} ayah translations\n`);
}

function getTrans(surahNumber, ayahNumber) {
  return TRANSLATION_CACHE[`${surahNumber}-${ayahNumber}`] || {};
}

const surahMeta = [
  { surahNumber: 1, surahName: 'Al-Fatiha', surahNameArabic: 'الفاتحة', surahNameEnglish: 'The Opening', revelationType: 'Meccan', totalAyahs: 7, paraNumber: 1 },
  { surahNumber: 2, surahName: 'Al-Baqarah', surahNameArabic: 'البقرة', surahNameEnglish: 'The Cow', revelationType: 'Medinan', totalAyahs: 286, paraNumber: 1 },
  { surahNumber: 3, surahName: 'Aal-e-Imran', surahNameArabic: 'آل عمران', surahNameEnglish: 'The Family of Imran', revelationType: 'Medinan', totalAyahs: 200, paraNumber: 3 },
  { surahNumber: 4, surahName: 'An-Nisa', surahNameArabic: 'النساء', surahNameEnglish: 'The Women', revelationType: 'Medinan', totalAyahs: 176, paraNumber: 4 },
  { surahNumber: 5, surahName: 'Al-Maidah', surahNameArabic: 'المائدة', surahNameEnglish: 'The Table Spread', revelationType: 'Medinan', totalAyahs: 120, paraNumber: 6 },
  { surahNumber: 6, surahName: 'Al-Anam', surahNameArabic: 'الأنعام', surahNameEnglish: 'The Cattle', revelationType: 'Meccan', totalAyahs: 165, paraNumber: 7 },
  { surahNumber: 7, surahName: 'Al-Araf', surahNameArabic: 'الأعراف', surahNameEnglish: 'The Heights', revelationType: 'Meccan', totalAyahs: 206, paraNumber: 8 },
  { surahNumber: 8, surahName: 'Al-Anfal', surahNameArabic: 'الأنفال', surahNameEnglish: 'The Spoils of War', revelationType: 'Medinan', totalAyahs: 75, paraNumber: 9 },
  { surahNumber: 9, surahName: 'At-Tawbah', surahNameArabic: 'التوبة', surahNameEnglish: 'The Repentance', revelationType: 'Medinan', totalAyahs: 129, paraNumber: 10 },
  { surahNumber: 10, surahName: 'Yunus', surahNameArabic: 'يونس', surahNameEnglish: 'Jonah', revelationType: 'Meccan', totalAyahs: 109, paraNumber: 11 },
  { surahNumber: 11, surahName: 'Hud', surahNameArabic: 'هود', surahNameEnglish: 'Hud', revelationType: 'Meccan', totalAyahs: 123, paraNumber: 11 },
  { surahNumber: 12, surahName: 'Yusuf', surahNameArabic: 'يوسف', surahNameEnglish: 'Joseph', revelationType: 'Meccan', totalAyahs: 111, paraNumber: 12 },
  { surahNumber: 13, surahName: 'Ar-Rad', surahNameArabic: 'الرعد', surahNameEnglish: 'The Thunder', revelationType: 'Medinan', totalAyahs: 43, paraNumber: 13 },
  { surahNumber: 14, surahName: 'Ibrahim', surahNameArabic: 'إبراهيم', surahNameEnglish: 'Abraham', revelationType: 'Meccan', totalAyahs: 52, paraNumber: 13 },
  { surahNumber: 15, surahName: 'Al-Hijr', surahNameArabic: 'الحجر', surahNameEnglish: 'The Rocky Tract', revelationType: 'Meccan', totalAyahs: 99, paraNumber: 14 },
  { surahNumber: 16, surahName: 'An-Nahl', surahNameArabic: 'النحل', surahNameEnglish: 'The Bee', revelationType: 'Meccan', totalAyahs: 128, paraNumber: 14 },
  { surahNumber: 17, surahName: 'Al-Isra', surahNameArabic: 'الإسراء', surahNameEnglish: 'The Night Journey', revelationType: 'Meccan', totalAyahs: 111, paraNumber: 15 },
  { surahNumber: 18, surahName: 'Al-Kahf', surahNameArabic: 'الكهف', surahNameEnglish: 'The Cave', revelationType: 'Meccan', totalAyahs: 110, paraNumber: 15 },
  { surahNumber: 19, surahName: 'Maryam', surahNameArabic: 'مريم', surahNameEnglish: 'Mary', revelationType: 'Meccan', totalAyahs: 98, paraNumber: 16 },
  { surahNumber: 20, surahName: 'Taha', surahNameArabic: 'طه', surahNameEnglish: 'Ta-Ha', revelationType: 'Meccan', totalAyahs: 135, paraNumber: 16 },
  { surahNumber: 21, surahName: 'Al-Anbiya', surahNameArabic: 'الأنبياء', surahNameEnglish: 'The Prophets', revelationType: 'Meccan', totalAyahs: 112, paraNumber: 17 },
  { surahNumber: 22, surahName: 'Al-Hajj', surahNameArabic: 'الحج', surahNameEnglish: 'The Pilgrimage', revelationType: 'Medinan', totalAyahs: 78, paraNumber: 17 },
  { surahNumber: 23, surahName: 'Al-Muminun', surahNameArabic: 'المؤمنون', surahNameEnglish: 'The Believers', revelationType: 'Meccan', totalAyahs: 118, paraNumber: 18 },
  { surahNumber: 24, surahName: 'An-Nur', surahNameArabic: 'النور', surahNameEnglish: 'The Light', revelationType: 'Medinan', totalAyahs: 64, paraNumber: 18 },
  { surahNumber: 25, surahName: 'Al-Furqan', surahNameArabic: 'الفرقان', surahNameEnglish: 'The Criterion', revelationType: 'Meccan', totalAyahs: 77, paraNumber: 18 },
  { surahNumber: 26, surahName: 'Ash-Shuara', surahNameArabic: 'الشعراء', surahNameEnglish: 'The Poets', revelationType: 'Meccan', totalAyahs: 227, paraNumber: 19 },
  { surahNumber: 27, surahName: 'An-Naml', surahNameArabic: 'النمل', surahNameEnglish: 'The Ant', revelationType: 'Meccan', totalAyahs: 93, paraNumber: 19 },
  { surahNumber: 28, surahName: 'Al-Qasas', surahNameArabic: 'القصص', surahNameEnglish: 'The Stories', revelationType: 'Meccan', totalAyahs: 88, paraNumber: 20 },
  { surahNumber: 29, surahName: 'Al-Ankabut', surahNameArabic: 'العنكبوت', surahNameEnglish: 'The Spider', revelationType: 'Meccan', totalAyahs: 69, paraNumber: 20 },
  { surahNumber: 30, surahName: 'Ar-Rum', surahNameArabic: 'الروم', surahNameEnglish: 'The Romans', revelationType: 'Meccan', totalAyahs: 60, paraNumber: 21 },
  { surahNumber: 31, surahName: 'Luqman', surahNameArabic: 'لقمان', surahNameEnglish: 'Luqman', revelationType: 'Meccan', totalAyahs: 34, paraNumber: 21 },
  { surahNumber: 32, surahName: 'As-Sajdah', surahNameArabic: 'السجدة', surahNameEnglish: 'The Prostration', revelationType: 'Meccan', totalAyahs: 30, paraNumber: 21 },
  { surahNumber: 33, surahName: 'Al-Ahzab', surahNameArabic: 'الأحزاب', surahNameEnglish: 'The Combined Forces', revelationType: 'Medinan', totalAyahs: 73, paraNumber: 21 },
  { surahNumber: 34, surahName: 'Saba', surahNameArabic: 'سبأ', surahNameEnglish: 'Sheba', revelationType: 'Meccan', totalAyahs: 54, paraNumber: 22 },
  { surahNumber: 35, surahName: 'Fatir', surahNameArabic: 'فاطر', surahNameEnglish: 'The Originator', revelationType: 'Meccan', totalAyahs: 45, paraNumber: 22 },
  { surahNumber: 36, surahName: 'Yasin', surahNameArabic: 'يس', surahNameEnglish: 'Ya Sin', revelationType: 'Meccan', totalAyahs: 83, paraNumber: 22 },
  { surahNumber: 37, surahName: 'As-Saffat', surahNameArabic: 'الصافات', surahNameEnglish: 'Those Ranged in Ranks', revelationType: 'Meccan', totalAyahs: 182, paraNumber: 23 },
  { surahNumber: 38, surahName: 'Sad', surahNameArabic: 'ص', surahNameEnglish: 'Sad', revelationType: 'Meccan', totalAyahs: 88, paraNumber: 23 },
  { surahNumber: 39, surahName: 'Az-Zumar', surahNameArabic: 'الزمر', surahNameEnglish: 'The Groups', revelationType: 'Meccan', totalAyahs: 75, paraNumber: 23 },
  { surahNumber: 40, surahName: 'Ghafir', surahNameArabic: 'غافر', surahNameEnglish: 'The Forgiver', revelationType: 'Meccan', totalAyahs: 85, paraNumber: 24 },
  { surahNumber: 41, surahName: 'Fussilat', surahNameArabic: 'فصلت', surahNameEnglish: 'Explained in Detail', revelationType: 'Meccan', totalAyahs: 54, paraNumber: 24 },
  { surahNumber: 42, surahName: 'Ash-Shura', surahNameArabic: 'الشورى', surahNameEnglish: 'The Consultation', revelationType: 'Meccan', totalAyahs: 53, paraNumber: 25 },
  { surahNumber: 43, surahName: 'Az-Zukhruf', surahNameArabic: 'الزخرف', surahNameEnglish: 'The Gold Adornments', revelationType: 'Meccan', totalAyahs: 89, paraNumber: 25 },
  { surahNumber: 44, surahName: 'Ad-Dukhan', surahNameArabic: 'الدخان', surahNameEnglish: 'The Smoke', revelationType: 'Meccan', totalAyahs: 59, paraNumber: 25 },
  { surahNumber: 45, surahName: 'Al-Jathiyah', surahNameArabic: 'الجاثية', surahNameEnglish: 'The Crouching', revelationType: 'Meccan', totalAyahs: 37, paraNumber: 25 },
  { surahNumber: 46, surahName: 'Al-Ahqaf', surahNameArabic: 'الأحقاف', surahNameEnglish: 'The Wind-Curved Sandhills', revelationType: 'Meccan', totalAyahs: 35, paraNumber: 26 },
  { surahNumber: 47, surahName: 'Muhammad', surahNameArabic: 'محمد', surahNameEnglish: 'Muhammad', revelationType: 'Medinan', totalAyahs: 38, paraNumber: 26 },
  { surahNumber: 48, surahName: 'Al-Fath', surahNameArabic: 'الفتح', surahNameEnglish: 'The Victory', revelationType: 'Medinan', totalAyahs: 29, paraNumber: 26 },
  { surahNumber: 49, surahName: 'Al-Hujurat', surahNameArabic: 'الحجرات', surahNameEnglish: 'The Rooms', revelationType: 'Medinan', totalAyahs: 18, paraNumber: 26 },
  { surahNumber: 50, surahName: 'Qaf', surahNameArabic: 'ق', surahNameEnglish: 'Qaf', revelationType: 'Meccan', totalAyahs: 45, paraNumber: 26 },
  { surahNumber: 51, surahName: 'Adh-Dhariyat', surahNameArabic: 'الذاريات', surahNameEnglish: 'The Winnowing Winds', revelationType: 'Meccan', totalAyahs: 60, paraNumber: 27 },
  { surahNumber: 52, surahName: 'At-Tur', surahNameArabic: 'الطور', surahNameEnglish: 'The Mount', revelationType: 'Meccan', totalAyahs: 49, paraNumber: 27 },
  { surahNumber: 53, surahName: 'An-Najm', surahNameArabic: 'النجم', surahNameEnglish: 'The Star', revelationType: 'Meccan', totalAyahs: 62, paraNumber: 27 },
  { surahNumber: 54, surahName: 'Al-Qamar', surahNameArabic: 'القمر', surahNameEnglish: 'The Moon', revelationType: 'Meccan', totalAyahs: 55, paraNumber: 27 },
  { surahNumber: 55, surahName: 'Ar-Rahman', surahNameArabic: 'الرحمن', surahNameEnglish: 'The Most Merciful', revelationType: 'Medinan', totalAyahs: 78, paraNumber: 27 },
  { surahNumber: 56, surahName: 'Al-Waqiah', surahNameArabic: 'الواقعة', surahNameEnglish: 'The Event', revelationType: 'Meccan', totalAyahs: 96, paraNumber: 27 },
  { surahNumber: 57, surahName: 'Al-Hadid', surahNameArabic: 'الحديد', surahNameEnglish: 'The Iron', revelationType: 'Medinan', totalAyahs: 29, paraNumber: 27 },
  { surahNumber: 58, surahName: 'Al-Mujadilah', surahNameArabic: 'المجادلة', surahNameEnglish: 'The Pleading Woman', revelationType: 'Medinan', totalAyahs: 22, paraNumber: 28 },
  { surahNumber: 59, surahName: 'Al-Hashr', surahNameArabic: 'الحشر', surahNameEnglish: 'The Exile', revelationType: 'Medinan', totalAyahs: 24, paraNumber: 28 },
  { surahNumber: 60, surahName: 'Al-Mumtahanah', surahNameArabic: 'الممتحنة', surahNameEnglish: 'She That Is To Be Examined', revelationType: 'Medinan', totalAyahs: 13, paraNumber: 28 },
  { surahNumber: 61, surahName: 'As-Saff', surahNameArabic: 'الصف', surahNameEnglish: 'The Ranks', revelationType: 'Medinan', totalAyahs: 14, paraNumber: 28 },
  { surahNumber: 62, surahName: 'Al-Jumuah', surahNameArabic: 'الجمعة', surahNameEnglish: 'The Congregation', revelationType: 'Medinan', totalAyahs: 11, paraNumber: 28 },
  { surahNumber: 63, surahName: 'Al-Munafiqun', surahNameArabic: 'المنافقون', surahNameEnglish: 'The Hypocrites', revelationType: 'Medinan', totalAyahs: 11, paraNumber: 28 },
  { surahNumber: 64, surahName: 'At-Taghabun', surahNameArabic: 'التغابن', surahNameEnglish: 'The Mutual Disillusion', revelationType: 'Medinan', totalAyahs: 18, paraNumber: 28 },
  { surahNumber: 65, surahName: 'At-Talaq', surahNameArabic: 'الطلاق', surahNameEnglish: 'The Divorce', revelationType: 'Medinan', totalAyahs: 12, paraNumber: 28 },
  { surahNumber: 66, surahName: 'At-Tahrim', surahNameArabic: 'التحريم', surahNameEnglish: 'The Prohibition', revelationType: 'Medinan', totalAyahs: 12, paraNumber: 28 },
  { surahNumber: 67, surahName: 'Al-Mulk', surahNameArabic: 'الملك', surahNameEnglish: 'The Sovereignty', revelationType: 'Meccan', totalAyahs: 30, paraNumber: 29 },
  { surahNumber: 68, surahName: 'Al-Qalam', surahNameArabic: 'القلم', surahNameEnglish: 'The Pen', revelationType: 'Meccan', totalAyahs: 52, paraNumber: 29 },
  { surahNumber: 69, surahName: 'Al-Haqqah', surahNameArabic: 'الحاقة', surahNameEnglish: 'The Reality', revelationType: 'Meccan', totalAyahs: 52, paraNumber: 29 },
  { surahNumber: 70, surahName: 'Al-Maarij', surahNameArabic: 'المعارج', surahNameEnglish: 'The Ascending Stairways', revelationType: 'Meccan', totalAyahs: 44, paraNumber: 29 },
  { surahNumber: 71, surahName: 'Nuh', surahNameArabic: 'نوح', surahNameEnglish: 'Noah', revelationType: 'Meccan', totalAyahs: 28, paraNumber: 29 },
  { surahNumber: 72, surahName: 'Al-Jinn', surahNameArabic: 'الجن', surahNameEnglish: 'The Jinn', revelationType: 'Meccan', totalAyahs: 28, paraNumber: 29 },
  { surahNumber: 73, surahName: 'Al-Muzzammil', surahNameArabic: 'المزمل', surahNameEnglish: 'The Enshrouded One', revelationType: 'Meccan', totalAyahs: 20, paraNumber: 29 },
  { surahNumber: 74, surahName: 'Al-Muddaththir', surahNameArabic: 'المدثر', surahNameEnglish: 'The Cloaked One', revelationType: 'Meccan', totalAyahs: 56, paraNumber: 29 },
  { surahNumber: 75, surahName: 'Al-Qiyamah', surahNameArabic: 'القيامة', surahNameEnglish: 'The Resurrection', revelationType: 'Meccan', totalAyahs: 40, paraNumber: 29 },
  { surahNumber: 76, surahName: 'Al-Insan', surahNameArabic: 'الإنسان', surahNameEnglish: 'The Man', revelationType: 'Medinan', totalAyahs: 31, paraNumber: 29 },
  { surahNumber: 77, surahName: 'Al-Mursalat', surahNameArabic: 'المرسلات', surahNameEnglish: 'The Emissaries', revelationType: 'Meccan', totalAyahs: 50, paraNumber: 29 },
  { surahNumber: 78, surahName: 'An-Naba', surahNameArabic: 'النبأ', surahNameEnglish: 'The Great News', revelationType: 'Meccan', totalAyahs: 40, paraNumber: 30 },
  { surahNumber: 79, surahName: 'An-Naziat', surahNameArabic: 'النازعات', surahNameEnglish: 'Those Who Drag Forth', revelationType: 'Meccan', totalAyahs: 46, paraNumber: 30 },
  { surahNumber: 80, surahName: 'Abasa', surahNameArabic: 'عبس', surahNameEnglish: 'He Frowned', revelationType: 'Meccan', totalAyahs: 42, paraNumber: 30 },
  { surahNumber: 81, surahName: 'At-Takwir', surahNameArabic: 'التكوير', surahNameEnglish: 'The Overthrowing', revelationType: 'Meccan', totalAyahs: 29, paraNumber: 30 },
  { surahNumber: 82, surahName: 'Al-Infitar', surahNameArabic: 'الانفطار', surahNameEnglish: 'The Cleaving', revelationType: 'Meccan', totalAyahs: 19, paraNumber: 30 },
  { surahNumber: 83, surahName: 'Al-Mutaffifin', surahNameArabic: 'المطففين', surahNameEnglish: 'The Defrauding', revelationType: 'Meccan', totalAyahs: 36, paraNumber: 30 },
  { surahNumber: 84, surahName: 'Al-Inshiqaq', surahNameArabic: 'الانشقاق', surahNameEnglish: 'The Sundering', revelationType: 'Meccan', totalAyahs: 25, paraNumber: 30 },
  { surahNumber: 85, surahName: 'Al-Buruj', surahNameArabic: 'البروج', surahNameEnglish: 'The Mansions of the Stars', revelationType: 'Meccan', totalAyahs: 22, paraNumber: 30 },
  { surahNumber: 86, surahName: 'At-Tariq', surahNameArabic: 'الطارق', surahNameEnglish: 'The Nightcommer', revelationType: 'Meccan', totalAyahs: 17, paraNumber: 30 },
  { surahNumber: 87, surahName: 'Al-Ala', surahNameArabic: 'الأعلى', surahNameEnglish: 'The Most High', revelationType: 'Meccan', totalAyahs: 19, paraNumber: 30 },
  { surahNumber: 88, surahName: 'Al-Ghashiyah', surahNameArabic: 'الغاشية', surahNameEnglish: 'The Overwhelming', revelationType: 'Meccan', totalAyahs: 26, paraNumber: 30 },
  { surahNumber: 89, surahName: 'Al-Fajr', surahNameArabic: 'الفجر', surahNameEnglish: 'The Dawn', revelationType: 'Meccan', totalAyahs: 30, paraNumber: 30 },
  { surahNumber: 90, surahName: 'Al-Balad', surahNameArabic: 'البلد', surahNameEnglish: 'The City', revelationType: 'Meccan', totalAyahs: 20, paraNumber: 30 },
  { surahNumber: 91, surahName: 'Ash-Shams', surahNameArabic: 'الشمس', surahNameEnglish: 'The Sun', revelationType: 'Meccan', totalAyahs: 15, paraNumber: 30 },
  { surahNumber: 92, surahName: 'Al-Layl', surahNameArabic: 'الليل', surahNameEnglish: 'The Night', revelationType: 'Meccan', totalAyahs: 21, paraNumber: 30 },
  { surahNumber: 93, surahName: 'Ad-Duha', surahNameArabic: 'الضحى', surahNameEnglish: 'The Morning Hours', revelationType: 'Meccan', totalAyahs: 11, paraNumber: 30 },
  { surahNumber: 94, surahName: 'Ash-Sharh', surahNameArabic: 'الشرح', surahNameEnglish: 'The Relief', revelationType: 'Meccan', totalAyahs: 8, paraNumber: 30 },
  { surahNumber: 95, surahName: 'At-Tin', surahNameArabic: 'التين', surahNameEnglish: 'The Fig', revelationType: 'Meccan', totalAyahs: 8, paraNumber: 30 },
  { surahNumber: 96, surahName: 'Al-Alaq', surahNameArabic: 'العلق', surahNameEnglish: 'The Clot', revelationType: 'Meccan', totalAyahs: 19, paraNumber: 30 },
  { surahNumber: 97, surahName: 'Al-Qadr', surahNameArabic: 'القدر', surahNameEnglish: 'The Power', revelationType: 'Meccan', totalAyahs: 5, paraNumber: 30 },
  { surahNumber: 98, surahName: 'Al-Bayyinah', surahNameArabic: 'البينة', surahNameEnglish: 'The Clear Proof', revelationType: 'Medinan', totalAyahs: 8, paraNumber: 30 },
  { surahNumber: 99, surahName: 'Az-Zalzalah', surahNameArabic: 'الزلزلة', surahNameEnglish: 'The Earthquake', revelationType: 'Medinan', totalAyahs: 8, paraNumber: 30 },
  { surahNumber: 100, surahName: 'Al-Adiyat', surahNameArabic: 'العاديات', surahNameEnglish: 'The Courser', revelationType: 'Meccan', totalAyahs: 11, paraNumber: 30 },
  { surahNumber: 101, surahName: 'Al-Qariah', surahNameArabic: 'القارعة', surahNameEnglish: 'The Calamity', revelationType: 'Meccan', totalAyahs: 11, paraNumber: 30 },
  { surahNumber: 102, surahName: 'At-Takathur', surahNameArabic: 'التكاثر', surahNameEnglish: 'The Rivalry in Worldly Increase', revelationType: 'Meccan', totalAyahs: 8, paraNumber: 30 },
  { surahNumber: 103, surahName: 'Al-Asr', surahNameArabic: 'العصر', surahNameEnglish: 'The Declining Day', revelationType: 'Meccan', totalAyahs: 3, paraNumber: 30 },
  { surahNumber: 104, surahName: 'Al-Humazah', surahNameArabic: 'الهمزة', surahNameEnglish: 'The Traducer', revelationType: 'Meccan', totalAyahs: 9, paraNumber: 30 },
  { surahNumber: 105, surahName: 'Al-Fil', surahNameArabic: 'الفيل', surahNameEnglish: 'The Elephant', revelationType: 'Meccan', totalAyahs: 5, paraNumber: 30 },
  { surahNumber: 106, surahName: 'Quraysh', surahNameArabic: 'قريش', surahNameEnglish: 'Quraysh', revelationType: 'Meccan', totalAyahs: 4, paraNumber: 30 },
  { surahNumber: 107, surahName: 'Al-Maun', surahNameArabic: 'الماعون', surahNameEnglish: 'The Small Kindnesses', revelationType: 'Meccan', totalAyahs: 7, paraNumber: 30 },
  { surahNumber: 108, surahName: 'Al-Kawthar', surahNameArabic: 'الكوثر', surahNameEnglish: 'The Abundance', revelationType: 'Meccan', totalAyahs: 3, paraNumber: 30 },
  { surahNumber: 109, surahName: 'Al-Kafirun', surahNameArabic: 'الكافرون', surahNameEnglish: 'The Disbelievers', revelationType: 'Meccan', totalAyahs: 6, paraNumber: 30 },
  { surahNumber: 110, surahName: 'An-Nasr', surahNameArabic: 'النصر', surahNameEnglish: 'The Divine Support', revelationType: 'Medinan', totalAyahs: 3, paraNumber: 30 },
  { surahNumber: 111, surahName: 'Al-Masad', surahNameArabic: 'المسد', surahNameEnglish: 'The Palm Fiber', revelationType: 'Meccan', totalAyahs: 5, paraNumber: 30 },
  { surahNumber: 112, surahName: 'Al-Ikhlas', surahNameArabic: 'الإخلاص', surahNameEnglish: 'The Sincerity', revelationType: 'Meccan', totalAyahs: 4, paraNumber: 30 },
  { surahNumber: 113, surahName: 'Al-Falaq', surahNameArabic: 'الفلق', surahNameEnglish: 'The Daybreak', revelationType: 'Meccan', totalAyahs: 5, paraNumber: 30 },
  { surahNumber: 114, surahName: 'An-Nas', surahNameArabic: 'الناس', surahNameEnglish: 'Mankind', revelationType: 'Meccan', totalAyahs: 6, paraNumber: 30 },
];

const extraHadithData = [
  { bookName: 'Musnad Ahmed', bookNameArabic: 'مسند أحمد', bookSlug: 'musnad', chapterNumber: 1, chapterName: 'Musnad of Abu Huraira', chapterNameArabic: 'مسند أبي هريرة', hadithNumber: '7985', narrator: 'Abu Huraira', arabicText: 'الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', translationEn: 'The Muslim is the one from whose tongue and hand the Muslims are safe.', translationUr: 'مسلمان وہ ہے جس کی زبان اور ہاتھ سے دوسرے مسلمان محفوظ رہیں', translationBn: 'মুসলিম সে যার জিহ্বা ও হাত থেকে অন্য মুসলিমরা নিরাপদ থাকে।', grade: 'sahih', gradeInfo: 'Musnad Ahmed 7985', source: 'Musnad Ahmed', bookReference: 'Book 1, Hadith 7985', keywords: ['muslim', 'safety', 'tongue', 'hands'] },
  { bookName: 'Musnad Ahmed', bookNameArabic: 'مسند أحمد', bookSlug: 'musnad', chapterNumber: 2, chapterName: 'Musnad of Anas', chapterNameArabic: 'مسند أنس', hadithNumber: '12627', narrator: 'Anas bin Malik', arabicText: 'لَا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لِأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', translationEn: 'None of you truly believes until he loves for his brother what he loves for himself.', translationUr: 'تم میں سے کوئی اس وقت تک مومن نہیں ہو سکتا جب تک اپنے بھائی کے لیے وہی پسند نہ کرے جو اپنے لیے پسند کرتا ہے', translationBn: 'তোমাদের কেউ ততক্ষণ পর্যন্ত মুমিন হতে পারবে না যতক্ষণ না সে তার ভাইয়ের জন্য তা-ই পছন্দ করে যা সে নিজের জন্য পছন্দ করে।', grade: 'sahih', gradeInfo: 'Musnad Ahmed 12627', source: 'Musnad Ahmed', bookReference: 'Book 2, Hadith 12627', keywords: ['faith', 'iman', 'brotherhood', 'love'] },
  { bookName: 'Sunan Al-Darimi', bookNameArabic: 'سنن الدارمي', bookSlug: 'darimi', chapterNumber: 1, chapterName: 'Knowledge', chapterNameArabic: 'العلم', hadithNumber: '1', narrator: 'Ibn Masud', arabicText: 'إِنَّ الْعِلْمَ لاَ يُعْطِيكَ بَعْضَهُ حَتَّى تُعْطِيَهُ كُلَّكَ', translationEn: 'Knowledge does not give you part of it until you give it all of yourself.', translationUr: 'علم تمہیں اپنا کچھ حصہ نہیں دیتا جب تک تم اسے اپنا سب کچھ نہ دے دو', translationBn: 'জ্ঞান তোমাকে তার কিছু অংশ দেয় না যতক্ষণ না তুমি তাকে নিজের সবকিছু দাও।', grade: 'hasan', gradeInfo: 'Sunan Al-Darimi 1', source: 'Sunan Al-Darimi', bookReference: 'Book 1, Hadith 1', keywords: ['knowledge', 'ilm', 'learning', 'dedication'] },
  { bookName: 'Sunan Al-Darimi', bookNameArabic: 'سنن الدارمي', bookSlug: 'darimi', chapterNumber: 2, chapterName: 'Prayer', chapterNameArabic: 'الصلاة', hadithNumber: '1234', narrator: 'Abu Huraira', arabicText: 'الصَّلاَةُ نُورُ الْمُؤْمِنِ', translationEn: 'Prayer is the light of the believer.', translationUr: 'نماز مومن کا نور ہے', translationBn: 'নামায মুমিনের আলো।', grade: 'sahih', gradeInfo: 'Sunan Al-Darimi 1234', source: 'Sunan Al-Darimi', bookReference: 'Book 2, Hadith 1234', keywords: ['prayer', 'light', 'nur', 'believer'] },
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(config.mongoUri);
    console.log('Connected to MongoDB\n');

    console.log('Clearing existing data...');
    await Promise.all([
      QuranData.deleteMany({}),
      Hadith.deleteMany({}),
    ]);
    console.log('Existing data cleared\n');

    await fetchTranslations();

    console.log('Loading ayah data from quran.json...');
    const ayahsRaw = require(path.join(__dirname, '..', 'data', 'quran.json'));
    console.log(`Loaded ${ayahsRaw.length} ayahs`);

    const ayahMap = {};
    for (const a of ayahsRaw) {
      if (!ayahMap[a.surahNumber]) ayahMap[a.surahNumber] = [];
      ayahMap[a.surahNumber].push(a);
    }

    const surahDocs = surahMeta.map((meta) => {
      const rawAyahs = ayahMap[meta.surahNumber] || [];
      return {
        ...meta,
        pages: '',
        ayahs: rawAyahs
          .sort((a, b) => a.ayahNumber - b.ayahNumber)
          .map((a) => {
            let text = a.arabic ? a.arabic.trim() : '';
            if (a.ayahNumber === 1 && meta.surahNumber !== 1) {
              text = text.replace(/^بِسْمِ اللَّهِ الرَّحْمَـ?ٰ?نِ الرَّحِيمِ\s*/u, '');
            }
            const t = getTrans(meta.surahNumber, a.ayahNumber);
            return {
              ayahNumber: a.ayahNumber,
              arabicText: text,
              translationEn: t.translationEn || a.translation || '',
              translationUr: t.translationUr || '',
              translationBn: '',
              tafseerIbnKathir: '',
              tafseerMuyassar: '',
              sajdah: false,
              ruku: 0,
              manzil: 0,
              hizbQuarter: 0,
              juz: a.juz || Math.ceil(meta.surahNumber / 4),
              page15Line: a.page || 0,
              page16Line: 0,
              page17Line: 0,
              page21Line: 0,
              audioUrl: '',
              audioUrls: {},
            };
          }),
      };
    });

    console.log('Seeding 114 Surahs with ayahs...');
    await QuranData.insertMany(surahDocs);
    console.log('114 Surahs seeded successfully\n');

    console.log('Seeding hadith data from fawazahmed0 API...');
    let apiHadithDocs = [];
    try {
      apiHadithDocs = await fetchAllHadithData();
    } catch (err) {
      console.log('  Hadith API fetch failed:', err.message);
    }

    const sampleDocs = extraHadithData.map((h) => ({
      ...h,
      textLength: h.arabicText.length,
    }));

    const allHadithDocs = [...apiHadithDocs, ...sampleDocs];

    console.log(`\nTotal hadiths to insert: ${allHadithDocs.length}`);
    console.log('  - From API:', apiHadithDocs.length);
    console.log('  - From samples:', sampleDocs.length);

    const BATCH_SIZE = 1000;
    for (let i = 0; i < allHadithDocs.length; i += BATCH_SIZE) {
      const batch = allHadithDocs.slice(i, i + BATCH_SIZE);
      await Hadith.insertMany(batch, { ordered: false });
      console.log(`  Inserted ${Math.min(i + BATCH_SIZE, allHadithDocs.length)}/${allHadithDocs.length} hadiths`);
    }

    const hadithCount = await Hadith.countDocuments();
    console.log(`\n✓ ${hadithCount} Hadiths seeded successfully`);

    console.log('\n✓ Database seeding completed successfully!');
    console.log('─'.repeat(40));
    console.log('To create an admin user, register via the app then update');
    console.log('the role in the database, or use a setup script.');
    console.log('─'.repeat(40));

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();

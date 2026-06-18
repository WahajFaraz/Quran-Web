const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const config = require('../config/index');
const Hadith = require('../models/Hadith');

async function check() {
  await mongoose.connect(config.mongoUri);

  // Check a few Ibn Majah records
  const samples = await Hadith.find({ bookSlug: 'ibnmajah' }).limit(5).lean();
  for (const s of samples) {
    console.log('--- Hadith #' + s.hadithNumber + ' (ch ' + s.chapterNumber + ') ---');
    console.log('  arabicText[:100]:', (s.arabicText || '').slice(0, 100));
    console.log('  translationEn[:100]:', (s.translationEn || '').slice(0, 100));
    console.log('  narrator:', s.narrator);
    console.log('  has translation:', !!s.translationEn);
    console.log('  translation length:', s.translationEn?.length);
  }

  // Check how many have English translation
  const withEn = await Hadith.countDocuments({ bookSlug: 'ibnmajah', translationEn: { $ne: '' } });
  const withoutEn = await Hadith.countDocuments({ bookSlug: 'ibnmajah', translationEn: '' });
  console.log('\nIbn Majah with English: ' + withEn + ' / without: ' + withoutEn);

  // Check the cache
  const fs = require('fs');
  const cacheFiles = fs.readdirSync('C:\\Users\\ADMIN\\Desktop\\OOPS\\Quran web\\server\\src\\data\\.hadith_cache');
  console.log('\nCache files:', cacheFiles);

  // Try checking the English edition directly
  const engData = JSON.parse(fs.readFileSync('C:\\Users\\ADMIN\\Desktop\\OOPS\\Quran web\\server\\src\\data\\.hadith_cache\\eng-ibnmajah.json', 'utf8'));
  console.log('Eng metadata sections:', Object.keys(engData.metadata?.sections || {}).length);
  console.log('Eng hadiths keys:', Object.keys(engData.hadiths || {}).length);

  // Sample an English hadith
  const firstKey = Object.keys(engData.hadiths)[0];
  const firstEng = engData.hadiths[firstKey];
  console.log('First English hadith keys:', Object.keys(firstEng));
  console.log('First English hadith:', JSON.stringify(firstEng, null, 2).slice(0, 300));

  process.exit(0);
}
check().catch(e => { console.error(e); process.exit(1); });

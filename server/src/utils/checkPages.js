const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });
const QuranData = require('../models/QuranData');
const config = require('../config/index');

async function check() {
  await mongoose.connect(config.mongoUri);
  const surahs = await QuranData.find({}, { surahNumber: 1, surahName: 1, 'ayahs.ayahNumber': 1, 'ayahs.page15Line': 1 }).sort({ surahNumber: 1 }).lean();
  for (const s of surahs) {
    const pages = [...new Set(s.ayahs.map(a => a.page15Line))].filter(Boolean).sort((a,b) => a-b);
    if (pages.length > 1) {
      console.log(`Surah ${s.surahNumber} (${s.surahName}): pages ${pages[0]}-${pages[pages.length-1]}, ${pages.length} pages`);
    } else if (pages.length === 1) {
      console.log(`Surah ${s.surahNumber} (${s.surahName}): page ${pages[0]} only`);
    }
  }
  await mongoose.disconnect();
}
check();

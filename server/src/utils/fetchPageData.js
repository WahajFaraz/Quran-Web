const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const https = require('https');

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const QuranData = require('../models/QuranData');
const config = require('../config/index');

function fetchJson(url) {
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

async function fetchPageData() {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  console.log('Fetching page data from alquran.cloud...');
  const resp = await fetchJson('https://api.alquran.cloud/v1/quran/en.asad');
  const surahs = resp?.data?.surahs || [];
  console.log(`Got ${surahs.length} surahs`);

  let updated = 0;
  for (const s of surahs) {
    const sn = s.number;
    const ayahPageMap = {};
    for (const a of s.ayahs) {
      ayahPageMap[a.numberInSurah] = a.page;
    }

    const surahDoc = await QuranData.findOne({ surahNumber: sn });
    if (!surahDoc || !surahDoc.ayahs) continue;

    let changed = false;
    for (const ayah of surahDoc.ayahs) {
      const page = ayahPageMap[ayah.ayahNumber];
      if (page && ayah.page15Line !== page) {
        ayah.page15Line = page;
        changed = true;
      }
    }

    if (changed) {
      await surahDoc.save();
      updated++;
    }
  }

  console.log(`Updated ${updated} surahs with page data`);

  const sample = await QuranData.findOne({ surahNumber: 1 });
  if (sample) {
    console.log('Sample Surah 1 page data:');
    sample.ayahs.forEach(a => console.log(`  Ayah ${a.ayahNumber}: page=${a.page15Line}`));
  }

  await mongoose.disconnect();
  console.log('Done');
}

fetchPageData().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

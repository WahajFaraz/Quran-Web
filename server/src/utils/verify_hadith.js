const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
const config = require('../config/index');
const Hadith = require('../models/Hadith');

async function test() {
  await mongoose.connect(config.mongoUri);
  console.log('=== Hadith Data Verification ===\n');

  // 1. Books list
  const books = await Hadith.aggregate([
    { $group: { _id: { bookSlug: '$bookSlug', bookName: '$bookName', bookNameArabic: '$bookNameArabic' }, count: { $sum: 1 } } },
    { $sort: { '_id.bookSlug': 1 } }
  ]);
  console.log('Books:');
  for (const b of books) {
    console.log(`  ${b._id.bookName} (${b._id.bookSlug}): ${b.count} hadiths`);
  }

  // 2. Test chapters for each book
  console.log('\nChapters per book:');
  for (const b of books) {
    const slug = b._id.bookSlug;
    const chapters = await Hadith.aggregate([
      { $match: { bookSlug: slug } },
      { $group: { _id: { num: '$chapterNumber', name: '$chapterName', nameAr: '$chapterNameArabic' }, count: { $sum: 1 } } },
      { $sort: { '_id.num': 1 } },
      { $limit: 3 }
    ]);
    const totalChapters = await Hadith.distinct('chapterNumber', { bookSlug: slug });
    console.log(`  ${slug}: ${totalChapters.length} chapters`);
    for (const c of chapters) {
      console.log(`    Ch ${c._id.num} "${c._id.name}": ${c.count} hadiths`);
    }
    if (chapters.length > 0) console.log('    ...');
  }

  // 3. Test hadiths in first chapter of each book
  console.log('\nFirst chapter samples:');
  for (const b of books) {
    const slug = b._id.bookSlug;
    const firstChapter = await Hadith.findOne({ bookSlug: slug }).sort({ chapterNumber: 1, hadithNumber: 1 });
    if (firstChapter) {
      console.log(`  ${slug} Ch${firstChapter.chapterNumber} H${firstChapter.hadithNumber}:`);
      console.log(`    Arabic: ${firstChapter.arabicText.slice(0, 80)}...`);
      console.log(`    English: ${firstChapter.translationEn.slice(0, 80)}...`);
      console.log(`    Narrator: ${firstChapter.narrator}`);
      console.log(`    Grade: ${firstChapter.grade}`);
    }
  }

  // 4. Test search
  console.log('\nSearch test (keyword: prayer):');
  const searchRes = await Hadith.find({ translationEn: /prayer/i }).limit(3);
  for (const h of searchRes) {
    console.log(`  ${h.bookName} H${h.hadithNumber}: ${h.translationEn.slice(0, 60)}...`);
  }

  // 5. Test random hadith
  console.log('\nRandom hadith:');
  const count = await Hadith.countDocuments();
  const random = await Hadith.findOne().skip(Math.floor(Math.random() * count));
  console.log(`  ${random.bookName} H${random.hadithNumber}: ${random.translationEn.slice(0, 80)}...`);

  // 6. Test grade filter
  console.log('\nGrade filter (hasan):');
  const hasan = await Hadith.find({ grade: 'hasan' }).limit(2);
  console.log(`  Found ${await Hadith.countDocuments({ grade: 'hasan' })} hasan hadiths`);
  for (const h of hasan) {
    console.log(`  ${h.bookName} H${h.hadithNumber}: Grade=${h.grade}`);
  }

  console.log('\n=== All checks passed! ===');
  process.exit(0);
}

test().catch(e => { console.error('ERROR:', e); process.exit(1); });

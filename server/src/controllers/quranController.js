const QuranData = require('../models/QuranData');
const Bookmark = require('../models/Bookmark');
const ReadingHistory = require('../models/ReadingHistory');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

let allAyahsCache = null;
let cachePromise = null;

async function loadAllAyahs() {
  const surahs = await QuranData.find(
    {},
    {
      surahNumber: 1,
      surahName: 1,
      surahNameArabic: 1,
      surahNameEnglish: 1,
      'ayahs.ayahNumber': 1,
      'ayahs.arabicText': 1,
      'ayahs.translationEn': 1,
      'ayahs.translationUr': 1,
      'ayahs.juz': 1,
      'ayahs.sajdah': 1,
      'ayahs.page15Line': 1,
    }
  )
    .sort({ surahNumber: 1 })
    .lean();

  const ayahs = [];
  for (const surah of surahs) {
    if (!surah.ayahs) continue;
    for (const ayah of surah.ayahs) {
      ayahs.push({
        surahNumber: surah.surahNumber,
        surahName: surah.surahName,
        surahNameArabic: surah.surahNameArabic,
        surahNameEnglish: surah.surahNameEnglish,
        ayahNumber: ayah.ayahNumber,
        arabicText: ayah.arabicText,
        translation: ayah.translationEn || '',
        translationUr: ayah.translationUr || '',
        juz: ayah.juz,
        sajdah: ayah.sajdah,
        page15Line: ayah.page15Line,
      });
    }
  }
  allAyahsCache = ayahs;
  return ayahs;
}

function getCachedAyahs() {
  if (allAyahsCache) return Promise.resolve(allAyahsCache);
  if (cachePromise) return cachePromise;
  cachePromise = loadAllAyahs().finally(() => { cachePromise = null; });
  return cachePromise;
}

module.exports.getCachedAyahs = getCachedAyahs;

exports.getSurahs = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    QuranData.find().select('-ayahs'),
    req.query
  )
    .filter()
    .sort()
    .limitFields();

  const surahs = await features.query;

  res.status(200).json({
    success: true,
    count: surahs.length,
    surahs,
  });
});

exports.getAllAyahs = asyncHandler(async (req, res) => {
  const ayahs = await getCachedAyahs();

  res.status(200).json({
    success: true,
    totalAyahs: ayahs.length,
    ayahs,
  });
});

exports.getSurah = asyncHandler(async (req, res, next) => {
  const surah = await QuranData.findOne({ surahNumber: Number(req.params.id) });

  if (!surah) {
    return next(new AppError('Surah not found', 404));
  }

  res.status(200).json({
    success: true,
    surah,
  });
});

exports.getJuz = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const juzNum = parseInt(id, 10);

  if (isNaN(juzNum) || juzNum < 1 || juzNum > 30) {
    return next(new AppError('Juz must be between 1 and 30', 400));
  }

  const surahs = await QuranData.find(
    { 'ayahs.juz': juzNum },
    { 'ayahs.$': 1, surahNumber: 1, surahName: 1, surahNameArabic: 1 }
  );

  const ayahs = [];
  for (const surah of surahs) {
    const surahAyahs = await QuranData.aggregate([
      { $match: { surahNumber: surah.surahNumber } },
      { $unwind: '$ayahs' },
      { $match: { 'ayahs.juz': juzNum } },
      {
        $project: {
          _id: 0,
          surahNumber: 1,
          surahName: 1,
          surahNameArabic: 1,
          ayahNumber: '$ayahs.ayahNumber',
          arabicText: '$ayahs.arabicText',
          translationEn: '$ayahs.translationEn',
        },
      },
    ]);
    ayahs.push(...surahAyahs);
  }

  res.status(200).json({
    success: true,
    juz: juzNum,
    count: ayahs.length,
    ayahs,
  });
});

exports.getAyah = asyncHandler(async (req, res, next) => {
  const { surahNumber, ayahNumber } = req.params;

  const surah = await QuranData.findOne(
    { surahNumber: parseInt(surahNumber, 10) },
    { ayahs: { $elemMatch: { ayahNumber: parseInt(ayahNumber, 10) } }, surahName: 1, surahNameArabic: 1, surahNameEnglish: 1 }
  );

  if (!surah || !surah.ayahs || surah.ayahs.length === 0) {
    return next(new AppError('Ayah not found', 404));
  }

  res.status(200).json({
    success: true,
    surahName: surah.surahName,
    surahNameArabic: surah.surahNameArabic,
    surahNameEnglish: surah.surahNameEnglish,
    ayah: surah.ayahs[0],
  });
});

exports.searchQuran = asyncHandler(async (req, res) => {
  const { q, language } = req.query;

  if (!q) {
    return next(new AppError('Search query is required', 400));
  }

  let searchFields = ['ayahs.arabicText', 'ayahs.translationEn'];
  if (language === 'ur') searchFields = ['ayahs.translationUr'];
  if (language === 'bn') searchFields = ['ayahs.translationBn'];
  if (language === 'ar') searchFields = ['ayahs.arabicText'];

  const regex = new RegExp(q, 'i');

  const results = await QuranData.aggregate([
    { $unwind: '$ayahs' },
    {
      $match: {
        $or: searchFields.map((field) => ({ [field]: regex })),
      },
    },
    {
      $project: {
        _id: 0,
        surahNumber: 1,
        surahName: 1,
        surahNameArabic: 1,
        surahNameEnglish: 1,
        ayahNumber: '$ayahs.ayahNumber',
        arabicText: '$ayahs.arabicText',
        translationEn: '$ayahs.translationEn',
        translationUr: '$ayahs.translationUr',
        translationBn: '$ayahs.translationBn',
        juz: '$ayahs.juz',
        juz: '$ayahs.juz',
      },
    },
    { $limit: 50 },
  ]);

  res.status(200).json({
    success: true,
    count: results.length,
    results,
  });
});

exports.getBookmarks = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Bookmark.find({ userId: req.user._id }),
    req.query
  )
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const bookmarks = await features.query;
  const total = await Bookmark.countDocuments({ userId: req.user._id });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: bookmarks.length,
    pagination,
    bookmarks,
  });
});

exports.addBookmark = asyncHandler(async (req, res, next) => {
  const { surahNumber, ayahNumber, type, note, tags } = req.body;

  const existing = await Bookmark.findOne({
    userId: req.user._id,
    surahNumber,
    ayahNumber: ayahNumber || null,
    type,
  });

  if (existing) {
    return next(new AppError('Bookmark already exists', 409));
  }

  const bookmark = await Bookmark.create({
    userId: req.user._id,
    surahNumber,
    ayahNumber: ayahNumber || null,
    type,
    note: note || '',
    tags: tags || [],
  });

  res.status(201).json({
    success: true,
    bookmark,
  });
});

exports.removeBookmark = asyncHandler(async (req, res, next) => {
  const bookmark = await Bookmark.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!bookmark) {
    return next(new AppError('Bookmark not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Bookmark removed',
  });
});

exports.getReadingHistory = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    ReadingHistory.find({ userId: req.user._id }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const history = await features.query;
  const total = await ReadingHistory.countDocuments({ userId: req.user._id });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: history.length,
    pagination,
    history,
  });
});

exports.saveReadingPosition = asyncHandler(async (req, res) => {
  const { surahNumber, ayahNumber, pageNumber, lineFormat, deviceInfo } = req.body;

  const record = await ReadingHistory.create({
    userId: req.user._id,
    surahNumber,
    ayahNumber: ayahNumber || null,
    pageNumber: pageNumber || null,
    lineFormat: lineFormat || '15line',
    deviceInfo: deviceInfo || '',
  });

  res.status(201).json({
    success: true,
    record,
  });
});

exports.getLastRead = asyncHandler(async (req, res) => {
  const lastRead = await ReadingHistory.findOne({ userId: req.user._id })
    .sort({ timestamp: -1 })
    .limit(1);

  if (!lastRead) {
    return res.status(200).json({
      success: true,
      lastRead: null,
      message: 'No reading history found',
    });
  }

  res.status(200).json({
    success: true,
    lastRead,
  });
});

exports.getTafseer = asyncHandler(async (req, res, next) => {
  const { surahNumber, ayahNumber } = req.params;

  const surah = await QuranData.findOne(
    { surahNumber: parseInt(surahNumber, 10) },
    {
      ayahs: {
        $elemMatch: { ayahNumber: parseInt(ayahNumber, 10) },
      },
      surahName: 1,
      surahNameArabic: 1,
    }
  );

  if (!surah || !surah.ayahs || surah.ayahs.length === 0) {
    return next(new AppError('Ayah not found', 404));
  }

  const ayah = surah.ayahs[0];

  res.status(200).json({
    success: true,
    surahName: surah.surahName,
    surahNameArabic: surah.surahNameArabic,
    ayahNumber: ayah.ayahNumber,
    arabicText: ayah.arabicText,
    tafseerIbnKathir: ayah.tafseerIbnKathir,
    tafseerMuyassar: ayah.tafseerMuyassar,
  });
});

const QARI_EVERYAYAH_MAP = {
  1: 'Abdurrahmaan_As-Sudais',
  2: 'Mishari_Rashid_al-Afasy',
  3: 'Saad_al-Ghamidi',
  4: 'Maher_Al-Muaiqly',
  5: 'Abdul_Basit_Murattal',
  6: 'Hani_Rifai',
  7: 'Yasser_Ad-Dosari',
  8: 'Nasser_Al-Qatami',
  9: 'Khalil_Al-Hussary',
  10: 'Muhammad_Jibreel',
  11: 'Ali_Jaber',
  12: 'Ahmad_Al-Ajmi',
  13: 'Salah_Al-Budair',
  14: 'Abdullah_Basfar',
  15: 'Islam_Sobhi',
};

exports.getAudio = asyncHandler(async (req, res, next) => {
  const { surahNumber, qariId } = req.params;

  const surah = await QuranData.findOne(
    { surahNumber: parseInt(surahNumber, 10) },
    { ayahs: 1, surahName: 1 }
  );

  if (!surah) {
    return next(new AppError('Surah not found', 404));
  }

  const reciterDir = QARI_EVERYAYAH_MAP[parseInt(qariId)] || 'Abdurrahmaan_As-Sudais';

  const audioData = surah.ayahs.map((ayah) => ({
    ayahNumber: ayah.ayahNumber,
    audioUrl: (ayah.audioUrls && ayah.audioUrls.get(qariId))
      ? ayah.audioUrls.get(qariId)
      : `https://everyayah.com/data/${reciterDir}/${String(surahNumber).padStart(3, '0')}${String(ayah.ayahNumber).padStart(3, '0')}.mp3`,
    audioUrls: ayah.audioUrls ? Object.fromEntries(ayah.audioUrls) : {},
  }));

  res.status(200).json({
    success: true,
    surahName: surah.surahName,
    surahNumber: parseInt(surahNumber, 10),
    audioData,
  });
});

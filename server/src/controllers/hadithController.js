const Hadith = require('../models/Hadith');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.getBooks = asyncHandler(async (req, res) => {
  const books = await Hadith.aggregate([
    {
      $group: {
        _id: { bookSlug: '$bookSlug', bookName: '$bookName', bookNameArabic: '$bookNameArabic' },
        totalHadith: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        bookSlug: '$_id.bookSlug',
        bookName: '$_id.bookName',
        bookNameArabic: '$_id.bookNameArabic',
        totalHadith: 1,
      },
    },
    { $sort: { bookName: 1 } },
  ]);

  res.status(200).json({
    success: true,
    count: books.length,
    books,
  });
});

exports.getChapters = asyncHandler(async (req, res, next) => {
  const { bookSlug } = req.params;

  const chapters = await Hadith.aggregate([
    { $match: { bookSlug } },
    {
      $group: {
        _id: { chapterNumber: '$chapterNumber', chapterName: '$chapterName', chapterNameArabic: '$chapterNameArabic' },
        totalHadith: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        chapterNumber: '$_id.chapterNumber',
        chapterName: '$_id.chapterName',
        chapterNameArabic: '$_id.chapterNameArabic',
        totalHadith: 1,
      },
    },
    { $sort: { chapterNumber: 1 } },
  ]);

  if (chapters.length === 0) {
    return next(new AppError('Book not found', 404));
  }

  res.status(200).json({
    success: true,
    bookSlug,
    count: chapters.length,
    chapters,
  });
});

exports.getHadithByChapter = asyncHandler(async (req, res) => {
  const { bookSlug, chapterNumber } = req.params;

  const features = new APIFeatures(
    Hadith.find({ bookSlug, chapterNumber: parseInt(chapterNumber, 10) }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const hadiths = await features.query;
  const total = await Hadith.countDocuments({
    bookSlug,
    chapterNumber: parseInt(chapterNumber, 10),
  });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: hadiths.length,
    pagination,
    hadiths,
  });
});

exports.getHadith = asyncHandler(async (req, res, next) => {
  const hadith = await Hadith.findById(req.params.id);

  if (!hadith) {
    return next(new AppError('Hadith not found', 404));
  }

  res.status(200).json({
    success: true,
    hadith,
  });
});

exports.searchHadith = asyncHandler(async (req, res) => {
  const { q, book, grade } = req.query;

  const filter = {};
  if (book) filter.bookSlug = book;
  if (grade) filter.grade = grade;

  if (q) {
    filter.$or = [
      { arabicText: { $regex: q, $options: 'i' } },
      { translationEn: { $regex: q, $options: 'i' } },
      { translationUr: { $regex: q, $options: 'i' } },
      { translationBn: { $regex: q, $options: 'i' } },
      { narrator: { $regex: q, $options: 'i' } },
      { keywords: { $regex: q, $options: 'i' } },
    ];
  }

  const features = new APIFeatures(Hadith.find(filter), req.query)
    .sort()
    .limitFields()
    .paginate();

  const hadiths = await features.query;
  const total = await Hadith.countDocuments(filter);
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: hadiths.length,
    pagination,
    hadiths,
  });
});

exports.getRandomHadith = asyncHandler(async (req, res) => {
  const count = await Hadith.countDocuments();
  if (count === 0) {
    return res.status(200).json({
      success: true,
      hadith: null,
      message: 'No hadith available',
    });
  }

  const random = Math.floor(Math.random() * count);
  const hadith = await Hadith.findOne().skip(random);

  res.status(200).json({
    success: true,
    hadith,
  });
});

exports.getHadithByGrade = asyncHandler(async (req, res) => {
  const { grade } = req.params;

  const validGrades = ['sahih', 'hasan', 'daif', 'mawdu'];
  if (!validGrades.includes(grade)) {
    return next(new AppError('Grade must be sahih, hasan, daif, or mawdu', 400));
  }

  const features = new APIFeatures(Hadith.find({ grade }), req.query)
    .sort()
    .limitFields()
    .paginate();

  const hadiths = await features.query;
  const total = await Hadith.countDocuments({ grade });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: hadiths.length,
    pagination,
    hadiths,
  });
});

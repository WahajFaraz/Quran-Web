const HifzRecord = require('../models/HifzRecord');
const HifzGoal = require('../models/HifzGoal');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.getProgress = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const totalRecords = await HifzRecord.countDocuments({ userId });
  const memorizedCount = await HifzRecord.countDocuments({ userId, type: 'memorized' });
  const revisedCount = await HifzRecord.countDocuments({ userId, type: 'revised' });
  const testedCount = await HifzRecord.countDocuments({ userId, type: 'tested' });

  const surahsMemorized = await HifzRecord.distinct('surahNumber', { userId, type: 'memorized' });

  let goal = await HifzGoal.findOne({ userId });
  if (!goal) {
    goal = await HifzGoal.create({ userId });
  }

  const totalAyahsMemorized = await HifzRecord.aggregate([
    { $match: { userId: userId, type: 'memorized' } },
    {
      $group: {
        _id: null,
        total: { $sum: { $subtract: ['$ayahEnd', '$ayahStart'] } },
      },
    },
  ]);

  const ayahCount = totalAyahsMemorized.length > 0 ? totalAyahsMemorized[0].total : 0;

  res.status(200).json({
    success: true,
    progress: {
      totalRecords,
      memorizedCount,
      revisedCount,
      testedCount,
      surahsMemorized: surahsMemorized.length,
      totalAyahsMemorized: ayahCount,
      goal: {
        targetAyahsPerDay: goal.targetAyahsPerDay,
        targetPagesPerWeek: goal.targetPagesPerWeek,
        currentStreak: goal.currentStreak,
        longestStreak: goal.longestStreak,
      },
    },
  });
});

exports.addRecord = asyncHandler(async (req, res) => {
  const { surahNumber, ayahStart, ayahEnd, type, score, notes, mistakes } = req.body;

  const record = await HifzRecord.create({
    userId: req.user._id,
    surahNumber,
    ayahStart,
    ayahEnd,
    type,
    score: score || null,
    notes: notes || '',
    mistakes: mistakes || [],
  });

  let goal = await HifzGoal.findOne({ userId: req.user._id });
  if (!goal) {
    goal = await HifzGoal.create({ userId: req.user._id });
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (goal.lastActivityDate) {
    const lastActive = new Date(goal.lastActivityDate);
    const lastActiveDay = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate());
    const diffDays = Math.floor((today - lastActiveDay) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      goal.currentStreak += 1;
    } else if (diffDays > 1) {
      goal.currentStreak = 1;
    }
  } else {
    goal.currentStreak = 1;
  }

  if (goal.currentStreak > goal.longestStreak) {
    goal.longestStreak = goal.currentStreak;
  }

  goal.lastActivityDate = now;
  await goal.save();

  res.status(201).json({
    success: true,
    record,
  });
});

exports.updateRecord = asyncHandler(async (req, res, next) => {
  const { score, notes, mistakes, completed, nextRevisionDate } = req.body;
  const updateData = {};

  if (score !== undefined) updateData.score = score;
  if (notes !== undefined) updateData.notes = notes;
  if (mistakes !== undefined) updateData.mistakes = mistakes;
  if (completed !== undefined) updateData.completed = completed;
  if (nextRevisionDate !== undefined) updateData.nextRevisionDate = nextRevisionDate;

  const record = await HifzRecord.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    updateData,
    { new: true, runValidators: true }
  );

  if (!record) {
    return next(new AppError('Record not found', 404));
  }

  res.status(200).json({
    success: true,
    record,
  });
});

exports.deleteRecord = asyncHandler(async (req, res, next) => {
  const record = await HifzRecord.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!record) {
    return next(new AppError('Record not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'Record deleted',
  });
});

exports.getRecordsBySurah = asyncHandler(async (req, res) => {
  const { surahNumber } = req.params;

  const features = new APIFeatures(
    HifzRecord.find({ userId: req.user._id, surahNumber: parseInt(surahNumber, 10) }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const records = await features.query;
  const total = await HifzRecord.countDocuments({
    userId: req.user._id,
    surahNumber: parseInt(surahNumber, 10),
  });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: records.length,
    pagination,
    records,
  });
});

exports.getDailyGoal = asyncHandler(async (req, res) => {
  let goal = await HifzGoal.findOne({ userId: req.user._id });
  if (!goal) {
    goal = await HifzGoal.create({ userId: req.user._id });
  }

  res.status(200).json({
    success: true,
    goal,
  });
});

exports.updateDailyGoal = asyncHandler(async (req, res) => {
  const { targetAyahsPerDay, targetPagesPerWeek } = req.body;
  const updateData = {};
  if (targetAyahsPerDay !== undefined) updateData.targetAyahsPerDay = targetAyahsPerDay;
  if (targetPagesPerWeek !== undefined) updateData.targetPagesPerWeek = targetPagesPerWeek;

  const goal = await HifzGoal.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updateData },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    goal,
  });
});

exports.getRevisionSchedule = asyncHandler(async (req, res) => {
  const now = new Date();

  const records = await HifzRecord.find({
    userId: req.user._id,
    nextRevisionDate: { $lte: now },
    completed: true,
  })
    .sort({ nextRevisionDate: 1 })
    .limit(50);

  res.status(200).json({
    success: true,
    count: records.length,
    records,
  });
});

exports.getStreakInfo = asyncHandler(async (req, res) => {
  let goal = await HifzGoal.findOne({ userId: req.user._id });
  if (!goal) {
    goal = await HifzGoal.create({ userId: req.user._id });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activityThisMonth = await HifzRecord.aggregate([
    {
      $match: {
        userId: req.user._id,
        date: {
          $gte: new Date(today.getFullYear(), today.getMonth(), 1),
        },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$date' },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    streak: {
      currentStreak: goal.currentStreak,
      longestStreak: goal.longestStreak,
      lastActivityDate: goal.lastActivityDate,
      activityThisMonth,
    },
  });
});

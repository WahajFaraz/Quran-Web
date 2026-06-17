const User = require('../models/User');
const Aalim = require('../models/Aalim');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Bookmark = require('../models/Bookmark');
const HifzRecord = require('../models/HifzRecord');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const activeUsers = await User.countDocuments({ isActive: true });
  const totalAalims = await Aalim.countDocuments();
  const verifiedAalims = await Aalim.countDocuments({ isVerified: true });
  const pendingAalims = await Aalim.countDocuments({ isVerified: false });
  const totalQuestions = await Question.countDocuments();
  const answeredQuestions = await Question.countDocuments({ isAnswered: true });
  const openQuestions = await Question.countDocuments({ status: 'open' });
  const totalAnswers = await Answer.countDocuments();
  const totalBookmarks = await Bookmark.countDocuments();
  const totalHifzRecords = await HifzRecord.countDocuments();

  const recentUsers = await User.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .select('name email role createdAt');

  const usersByRole = await User.aggregate([
    { $group: { _id: '$role', count: { $sum: 1 } } },
  ]);

  const questionsByCategory = await Question.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      users: {
        total: totalUsers,
        active: activeUsers,
        byRole: usersByRole,
      },
      aalims: {
        total: totalAalims,
        verified: verifiedAalims,
        pending: pendingAalims,
      },
      questions: {
        total: totalQuestions,
        answered: answeredQuestions,
        open: openQuestions,
        byCategory: questionsByCategory,
      },
      answers: totalAnswers,
      bookmarks: totalBookmarks,
      hifzRecords: totalHifzRecords,
    },
    recentUsers,
  });
});

exports.manageUsers = asyncHandler(async (req, res) => {
  const { action } = req.query;

  const features = new APIFeatures(User.find(), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();

  const users = await features.query;
  const total = await User.countDocuments(features.query._conditions);
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: users.length,
    pagination,
    users: users.map((u) => u.toPublicProfile()),
  });
});

exports.banUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  if (user.role === 'admin') {
    return next(new AppError('Cannot ban an admin user', 403));
  }

  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'unbanned' : 'banned'} successfully`,
    user: user.toPublicProfile(),
  });
});

exports.verifyAalims_admin = asyncHandler(async (req, res) => {
  const { status } = req.query;

  const filter = {};
  if (status === 'pending') filter.isVerified = false;
  if (status === 'verified') filter.isVerified = true;

  const features = new APIFeatures(
    Aalim.find(filter).populate('userId', 'name email'),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const aalims = await features.query;
  const total = await Aalim.countDocuments(filter);
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: aalims.length,
    pagination,
    aalims,
  });
});

exports.approveAalim = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { approve } = req.body;

  const aalim = await Aalim.findById(id);
  if (!aalim) {
    return next(new AppError('Aalim not found', 404));
  }

  aalim.isVerified = approve === true || approve === 'true';
  aalim.verifiedBy = req.user._id;
  aalim.verifiedAt = aalim.isVerified ? new Date() : null;
  await aalim.save();

  if (!aalim.isVerified) {
    await User.findByIdAndUpdate(aalim.userId, { role: 'user' });
  }

  res.status(200).json({
    success: true,
    aalim,
  });
});

exports.getContentReports = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Question.find({ isModerated: false }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const questions = await features.query.populate('userId', 'name email');
  const total = await Question.countDocuments({ isModerated: false });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: questions.length,
    pagination,
    questions,
  });
});

exports.getSystemLogs = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'System logs endpoint',
    logs: [],
  });
});

exports.deleteContent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { type } = req.query;

  if (type === 'question') {
    const question = await Question.findByIdAndDelete(id);
    if (!question) return next(new AppError('Question not found', 404));
    await Answer.deleteMany({ questionId: id });
  } else if (type === 'answer') {
    const answer = await Answer.findByIdAndDelete(id);
    if (!answer) return next(new AppError('Answer not found', 404));
  } else {
    return next(new AppError('Type must be question or answer', 400));
  }

  res.status(200).json({
    success: true,
    message: 'Content deleted',
  });
});

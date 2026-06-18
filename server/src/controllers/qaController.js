const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Aalim = require('../models/Aalim');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.getQuestions = asyncHandler(async (req, res) => {
  const features = new APIFeatures(Question.find(), req.query)
    .filter()
    .search(['title', 'content', 'tags'])
    .sort()
    .limitFields()
    .paginate();

  const questions = await features.query.populate('userId', 'name avatar');
  const total = await Question.countDocuments(features.query._conditions);
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: questions.length,
    pagination,
    questions,
  });
});

exports.getQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findById(req.params.id)
    .populate('userId', 'name avatar')
    .populate({
      path: 'answers',
      populate: { path: 'aalimId', select: 'name avatar' },
    });

  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  question.viewCount += 1;
  await question.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    question,
  });
});

exports.createQuestion = asyncHandler(async (req, res) => {
  const { title, content, category, tags } = req.body;

  const question = await Question.create({
    userId: req.user._id,
    title,
    content,
    category,
    tags: tags || [],
  });

  res.status(201).json({
    success: true,
    question,
  });
});

exports.updateQuestion = asyncHandler(async (req, res, next) => {
  const { title, content, category, tags, status } = req.body;
  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (content !== undefined) updateData.content = content;
  if (category !== undefined) updateData.category = category;
  if (tags !== undefined) updateData.tags = tags;
  if (status !== undefined) updateData.status = status;

  const question = await Question.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    updateData,
    { new: true, runValidators: true }
  );

  if (!question) {
    return next(new AppError('Question not found or unauthorized', 404));
  }

  res.status(200).json({
    success: true,
    question,
  });
});

exports.deleteQuestion = asyncHandler(async (req, res, next) => {
  const question = await Question.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!question) {
    return next(new AppError('Question not found or unauthorized', 404));
  }

  await Answer.deleteMany({ questionId: question._id });

  res.status(200).json({
    success: true,
    message: 'Question deleted',
  });
});

exports.searchQuestions = asyncHandler(async (req, res) => {
  const { q, category, status } = req.query;

  const filter = {};
  if (category) filter.category = category;
  if (status) filter.status = status;

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { content: { $regex: q, $options: 'i' } },
      { tags: { $regex: q, $options: 'i' } },
    ];
  }

  const features = new APIFeatures(Question.find(filter), req.query)
    .sort()
    .limitFields()
    .paginate();

  const questions = await features.query.populate('userId', 'name avatar');
  const total = await Question.countDocuments(filter);
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: questions.length,
    pagination,
    questions,
  });
});

exports.voteQuestion = asyncHandler(async (req, res, next) => {
  const { voteType } = req.body;
  const question = await Question.findById(req.params.id);

  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  const userId = req.user._id;
  const alreadyUpvoted = question.upvotes.includes(userId);

  if (voteType === 'upvote') {
    if (alreadyUpvoted) {
      question.upvotes.pull(userId);
    } else {
      question.upvotes.push(userId);
    }
  }

  await question.save();

  res.status(200).json({
    success: true,
    upvotes: question.upvotes.length,
    isUpvoted: !alreadyUpvoted,
  });
});

exports.submitAnswer = asyncHandler(async (req, res, next) => {
  if (!['aalim', 'admin'].includes(req.user.role)) {
    return next(new AppError('Only scholars (Aalim) can submit answers', 403));
  }

  const question = await Question.findById(req.params.id);
  if (!question) {
    return next(new AppError('Question not found', 404));
  }

  if (question.status === 'closed') {
    return next(new AppError('This question is closed for answers', 400));
  }

  const aalim = await Aalim.findOne({ userId: req.user._id });
  const aalimName = aalim ? aalim.fullName : req.user.name;

  const answer = await Answer.create({
    questionId: question._id,
    aalimId: req.user._id,
    aalimName,
    content: req.body.content,
    evidences: req.body.evidences || [],
  });

  question.isAnswered = true;
  question.status = 'answered';
  await question.save();

  if (aalim) {
    aalim.totalAnswers += 1;
    await aalim.save();
  }

  if (String(question.userId) !== String(req.user._id)) {
    await Notification.create({
      userId: question.userId,
      type: 'answer_received',
      title: 'New answer to your question',
      message: `${aalimName} has answered your question: "${question.title.substring(0, 100)}"`,
      link: `/qa/${question._id}`,
      relatedId: question._id,
      relatedModel: 'Question',
    });
  }

  res.status(201).json({
    success: true,
    answer,
  });
});

exports.getAnswers = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Answer.find({ questionId: req.params.id }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const answers = await features.query.populate('aalimId', 'name avatar');
  const total = await Answer.countDocuments({ questionId: req.params.id });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: answers.length,
    pagination,
    answers,
  });
});

exports.acceptAnswer = asyncHandler(async (req, res, next) => {
  const answer = await Answer.findById(req.params.id);
  if (!answer) {
    return next(new AppError('Answer not found', 404));
  }

  const question = await Question.findById(answer.questionId);
  if (!question || String(question.userId) !== String(req.user._id)) {
    return next(new AppError('Only the question owner can accept an answer', 403));
  }

  await Answer.updateMany(
    { questionId: answer.questionId },
    { isAccepted: false }
  );

  answer.isAccepted = true;
  await answer.save();

  res.status(200).json({
    success: true,
    answer,
  });
});

exports.voteAnswer = asyncHandler(async (req, res, next) => {
  const { voteType } = req.body;
  const answer = await Answer.findById(req.params.id);

  if (!answer) {
    return next(new AppError('Answer not found', 404));
  }

  const userId = req.user._id;
  const alreadyUpvoted = answer.upvotes.includes(userId);
  const alreadyDownvoted = answer.downvotes.includes(userId);

  if (voteType === 'upvote') {
    if (alreadyUpvoted) {
      answer.upvotes.pull(userId);
    } else {
      answer.upvotes.push(userId);
      if (alreadyDownvoted) answer.downvotes.pull(userId);
    }
  } else if (voteType === 'downvote') {
    if (alreadyDownvoted) {
      answer.downvotes.pull(userId);
    } else {
      answer.downvotes.push(userId);
      if (alreadyUpvoted) answer.upvotes.pull(userId);
    }
  }

  await answer.save();

  res.status(200).json({
    success: true,
    upvotes: answer.upvotes.length,
    downvotes: answer.downvotes.length,
  });
});

exports.deleteAnswer = asyncHandler(async (req, res, next) => {
  const answer = await Answer.findOneAndDelete({
    _id: req.params.id,
    aalimId: req.user._id,
  });

  if (!answer) {
    return next(new AppError('Answer not found or unauthorized', 404));
  }

  const remaining = await Answer.countDocuments({ questionId: answer.questionId });
  if (remaining === 0) {
    await Question.findByIdAndUpdate(answer.questionId, {
      isAnswered: false,
      status: 'open',
    });
  }

  const aalim = await Aalim.findOne({ userId: req.user._id });
  if (aalim && aalim.totalAnswers > 0) {
    aalim.totalAnswers -= 1;
    await aalim.save();
  }

  res.status(200).json({
    success: true,
    message: 'Answer deleted',
  });
});

exports.getMyQuestions = asyncHandler(async (req, res) => {
  const features = new APIFeatures(
    Question.find({ userId: req.user._id }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const questions = await features.query;
  const total = await Question.countDocuments({ userId: req.user._id });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: questions.length,
    pagination,
    questions,
  });
});

exports.getPendingAnswers = asyncHandler(async (req, res) => {
  const aalim = await Aalim.findOne({ userId: req.user._id });
  if (!aalim) {
    return next(new AppError('You are not registered as an Aalim', 403));
  }

  const features = new APIFeatures(
    Answer.find({ aalimId: req.user._id }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const answers = await features.query.populate('questionId', 'title category status');
  const total = await Answer.countDocuments({ aalimId: req.user._id });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: answers.length,
    pagination,
    answers,
  });
});

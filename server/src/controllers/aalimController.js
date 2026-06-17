const Aalim = require('../models/Aalim');
const User = require('../models/User');
const Answer = require('../models/Answer');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.registerAsAalim = asyncHandler(async (req, res, next) => {
  const existing = await Aalim.findOne({ userId: req.user._id });
  if (existing) {
    return next(new AppError('You are already registered as an Aalim', 409));
  }

  const {
    fullName,
    bio,
    specialization,
    qualifications,
    yearsOfExperience,
    languages,
    contactEmail,
  } = req.body;

  const aalim = await Aalim.create({
    userId: req.user._id,
    fullName: fullName || req.user.name,
    bio: bio || '',
    specialization: specialization || [],
    qualifications: qualifications || '',
    yearsOfExperience: yearsOfExperience || 0,
    languages: languages || [],
    contactEmail: contactEmail || req.user.email,
  });

  await User.findByIdAndUpdate(req.user._id, { role: 'aalim' });

  res.status(201).json({
    success: true,
    aalim,
  });
});

exports.getAalimProfile = asyncHandler(async (req, res, next) => {
  const aalim = await Aalim.findOne({ userId: req.user._id }).populate(
    'userId',
    'name email avatar'
  );

  if (!aalim) {
    return next(new AppError('Aalim profile not found. Please register first.', 404));
  }

  res.status(200).json({
    success: true,
    aalim,
  });
});

exports.updateAalimProfile = asyncHandler(async (req, res, next) => {
  const {
    fullName,
    bio,
    specialization,
    qualifications,
    yearsOfExperience,
    languages,
    contactEmail,
  } = req.body;

  const updateData = {};
  if (fullName !== undefined) updateData.fullName = fullName;
  if (bio !== undefined) updateData.bio = bio;
  if (specialization !== undefined) updateData.specialization = specialization;
  if (qualifications !== undefined) updateData.qualifications = qualifications;
  if (yearsOfExperience !== undefined) updateData.yearsOfExperience = yearsOfExperience;
  if (languages !== undefined) updateData.languages = languages;
  if (contactEmail !== undefined) updateData.contactEmail = contactEmail;

  const aalim = await Aalim.findOneAndUpdate(
    { userId: req.user._id },
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!aalim) {
    return next(new AppError('Aalim profile not found', 404));
  }

  res.status(200).json({
    success: true,
    aalim,
  });
});

exports.getAalims = asyncHandler(async (req, res) => {
  const filter = { isVerified: true };
  if (req.query.specialization) {
    filter.specialization = { $in: [req.query.specialization] };
  }

  const features = new APIFeatures(Aalim.find(filter), req.query)
    .sort()
    .limitFields()
    .paginate();

  const aalims = await features.query.populate('userId', 'name avatar');
  const total = await Aalim.countDocuments(filter);
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: aalims.length,
    pagination,
    aalims,
  });
});

exports.verifyAalim = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { verified } = req.body;

  if (verified === undefined) {
    return next(new AppError('Verified status is required', 400));
  }

  const aalim = await Aalim.findById(id);
  if (!aalim) {
    return next(new AppError('Aalim not found', 404));
  }

  aalim.isVerified = verified;
  aalim.verifiedBy = req.user._id;
  aalim.verifiedAt = verified ? new Date() : null;
  await aalim.save();

  if (!verified) {
    await User.findByIdAndUpdate(aalim.userId, { role: 'user' });
  }

  res.status(200).json({
    success: true,
    aalim,
  });
});

exports.getAalimStats = asyncHandler(async (req, res, next) => {
  const aalim = await Aalim.findOne({ userId: req.user._id });
  if (!aalim) {
    return next(new AppError('Aalim profile not found', 404));
  }

  const totalAnswers = await Answer.countDocuments({ aalimId: req.user._id });
  const acceptedAnswers = await Answer.countDocuments({ aalimId: req.user._id, isAccepted: true });
  const totalUpvotes = await Answer.aggregate([
    { $match: { aalimId: req.user._id } },
    { $project: { upvoteCount: { $size: '$upvotes' } } },
    { $group: { _id: null, total: { $sum: '$upvoteCount' } } },
  ]);

  const upvoteCount = totalUpvotes.length > 0 ? totalUpvotes[0].total : 0;

  res.status(200).json({
    success: true,
    stats: {
      totalAnswers,
      acceptedAnswers,
      acceptanceRate: totalAnswers > 0 ? Math.round((acceptedAnswers / totalAnswers) * 100) : 0,
      totalUpvotes: upvoteCount,
      rating: aalim.ratings,
      rank: aalim.totalAnswers,
    },
  });
});

exports.uploadCertificate = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Please upload a certificate file', 400));
  }

  const aalim = await Aalim.findOne({ userId: req.user._id });
  if (!aalim) {
    return next(new AppError('Aalim profile not found', 404));
  }

  aalim.sanad.push({
    url: req.file.path,
    publicId: req.file.filename,
    title: req.body.title || 'Certificate',
  });

  await aalim.save();

  res.status(201).json({
    success: true,
    sanad: aalim.sanad,
  });
});

exports.deleteCertificate = asyncHandler(async (req, res, next) => {
  const aalim = await Aalim.findOne({ userId: req.user._id });
  if (!aalim) {
    return next(new AppError('Aalim profile not found', 404));
  }

  const certIndex = aalim.sanad.findIndex(
    (s) => s._id.toString() === req.params.id
  );

  if (certIndex === -1) {
    return next(new AppError('Certificate not found', 404));
  }

  aalim.sanad.splice(certIndex, 1);
  await aalim.save();

  res.status(200).json({
    success: true,
    message: 'Certificate removed',
    sanad: aalim.sanad,
  });
});

exports.getAalimAnswers = asyncHandler(async (req, res) => {
  const aalim = await Aalim.findOne({ userId: req.user._id });
  if (!aalim) {
    return next(new AppError('Aalim profile not found', 404));
  }

  const features = new APIFeatures(
    Answer.find({ aalimId: req.user._id }),
    req.query
  )
    .sort()
    .limitFields()
    .paginate();

  const answers = await features.query.populate('questionId', 'title category');
  const total = await Answer.countDocuments({ aalimId: req.user._id });
  const pagination = await features.getPaginationInfo(total);

  res.status(200).json({
    success: true,
    count: answers.length,
    pagination,
    answers,
  });
});

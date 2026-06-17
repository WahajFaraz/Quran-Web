const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../middleware/errorHandler');
const APIFeatures = require('../utils/apiFeatures');

exports.getUsers = asyncHandler(async (req, res) => {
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

exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    user: user.toPublicProfile(),
  });
});

exports.updateUser = asyncHandler(async (req, res, next) => {
  const { name, email, role, isActive, avatar } = req.body;
  const updateData = {};

  if (name !== undefined) updateData.name = name;
  if (email !== undefined) updateData.email = email;
  if (role !== undefined) updateData.role = role;
  if (isActive !== undefined) updateData.isActive = isActive;
  if (avatar !== undefined) updateData.avatar = avatar;

  const user = await User.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    user: user.toPublicProfile(),
  });
});

exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  res.status(200).json({
    success: true,
    message: 'User deactivated successfully',
  });
});

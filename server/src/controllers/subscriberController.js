const Subscriber = require('../models/Subscriber');
const AppError = require('../middleware/errorHandler');
const asyncHandler = require('../utils/asyncHandler');

exports.subscribe = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  if (!email) return next(new AppError('Email is required', 400));

  const exists = await Subscriber.findOne({ email: email.toLowerCase() });
  if (exists) {
    if (!exists.active) {
      exists.active = true;
      await exists.save();
      return res.status(200).json({ success: true, message: 'Subscription reactivated' });
    }
    return res.status(200).json({ success: true, message: 'Already subscribed' });
  }

  await Subscriber.create({ email });
  res.status(201).json({ success: true, message: 'Successfully subscribed' });
});

exports.unsubscribe = asyncHandler(async (req, res, next) => {
  const { email } = req.params;
  const subscriber = await Subscriber.findOne({ email: email.toLowerCase() });
  if (!subscriber) return next(new AppError('Email not found', 404));

  subscriber.active = false;
  await subscriber.save();
  res.status(200).json({ success: true, message: 'Unsubscribed successfully' });
});

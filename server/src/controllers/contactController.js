const ContactMessage = require('../models/ContactMessage');
const Feedback = require('../models/Feedback');
const AppError = require('../middleware/errorHandler');
const asyncHandler = require('../utils/asyncHandler');

exports.sendMessage = asyncHandler(async (req, res, next) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return next(new AppError('All fields are required', 400));
  }
  await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ success: true, message: 'Message sent successfully' });
});

exports.submitFeedback = asyncHandler(async (req, res, next) => {
  const { name, email, type, message, rating } = req.body;
  if (!message) return next(new AppError('Feedback message is required', 400));
  await Feedback.create({ name, email, type, message, rating });
  res.status(201).json({ success: true, message: 'Feedback submitted successfully' });
});

const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: 'Anonymous',
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['suggestion', 'bug', 'feature', 'compliment', 'other'],
      default: 'other',
    },
    message: {
      type: String,
      required: [true, 'Feedback message is required'],
      trim: true,
      maxlength: [5000, 'Message cannot exceed 5000 characters'],
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);

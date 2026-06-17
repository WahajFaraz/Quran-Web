const mongoose = require('mongoose');

const hifzGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    targetAyahsPerDay: {
      type: Number,
      default: 3,
      min: 1,
      max: 50,
    },
    targetPagesPerWeek: {
      type: Number,
      default: 2,
      min: 1,
      max: 50,
    },
    totalMemorizedAyahs: {
      type: Number,
      default: 0,
    },
    totalMemorizedPages: {
      type: Number,
      default: 0,
    },
    currentStreak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    lastActivityDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('HifzGoal', hifzGoalSchema);

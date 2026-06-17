const mongoose = require('mongoose');

const hifzRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    surahNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 114,
    },
    ayahStart: {
      type: Number,
      required: true,
    },
    ayahEnd: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    type: {
      type: String,
      enum: {
        values: ['memorized', 'revised', 'tested'],
        message: 'Type must be memorized, revised, or tested',
      },
      required: true,
    },
    score: {
      type: Number,
      min: 0,
      max: 10,
      default: null,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    mistakes: [
      {
        ayahNumber: Number,
        mistakeType: {
          type: String,
          enum: ['tajweed', 'pronunciation', 'forget', 'melody', 'other'],
        },
        description: String,
      },
    ],
    isRevision: {
      type: Boolean,
      default: false,
    },
    nextRevisionDate: {
      type: Date,
      default: null,
    },
    completed: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

hifzRecordSchema.index({ userId: 1, surahNumber: 1, date: -1 });
hifzRecordSchema.index({ userId: 1, type: 1 });
hifzRecordSchema.index({ userId: 1, nextRevisionDate: 1 });

module.exports = mongoose.model('HifzRecord', hifzRecordSchema);

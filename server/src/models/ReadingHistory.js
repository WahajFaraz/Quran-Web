const mongoose = require('mongoose');

const readingHistorySchema = new mongoose.Schema({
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
  ayahNumber: {
    type: Number,
    default: null,
  },
  pageNumber: {
    type: Number,
    default: null,
  },
  lineFormat: {
    type: String,
    enum: ['15line', '16line', '17line', '21line'],
    default: '15line',
  },
  deviceInfo: {
    type: String,
    default: '',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

readingHistorySchema.index({ userId: 1, timestamp: -1 });
readingHistorySchema.index({ userId: 1, surahNumber: 1, ayahNumber: 1 });

module.exports = mongoose.model('ReadingHistory', readingHistorySchema);

const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema(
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
    ayahNumber: {
      type: Number,
      default: null,
    },
    note: {
      type: String,
      maxlength: [500, 'Note cannot exceed 500 characters'],
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    type: {
      type: String,
      enum: {
        values: ['ayah', 'page', 'surah', 'juz'],
        message: 'Type must be ayah, page, surah, or juz',
      },
      default: 'ayah',
    },
  },
  {
    timestamps: true,
  }
);

bookmarkSchema.index({ userId: 1, surahNumber: 1, ayahNumber: 1 }, { unique: true });
bookmarkSchema.index({ userId: 1, type: 1 });
bookmarkSchema.index({ userId: 1, tags: 1 });

module.exports = mongoose.model('Bookmark', bookmarkSchema);

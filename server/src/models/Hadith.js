const mongoose = require('mongoose');

const hadithSchema = new mongoose.Schema(
  {
    bookName: {
      type: String,
      required: true,
      trim: true,
    },
    bookNameArabic: {
      type: String,
      default: '',
    },
    bookSlug: {
      type: String,
      required: true,
      trim: true,
    },
    chapterNumber: {
      type: Number,
      default: 0,
    },
    chapterName: {
      type: String,
      default: '',
    },
    chapterNameArabic: {
      type: String,
      default: '',
    },
    hadithNumber: {
      type: String,
      required: true,
    },
    narrator: {
      type: String,
      default: '',
    },
    arabicText: {
      type: String,
      required: true,
    },
    translationEn: {
      type: String,
      default: '',
    },
    translationUr: {
      type: String,
      default: '',
    },
    translationBn: {
      type: String,
      default: '',
    },
    grade: {
      type: String,
      enum: {
        values: ['sahih', 'hasan', 'daif', 'mawdu'],
        message: 'Grade must be sahih, hasan, daif, or mawdu',
      },
      default: 'sahih',
    },
    gradeInfo: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      default: '',
    },
    bookReference: {
      type: String,
      default: '',
    },
    chapterReference: {
      type: String,
      default: '',
    },
    textLength: {
      type: Number,
      default: 0,
    },
    keywords: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

hadithSchema.index({ bookSlug: 1, chapterNumber: 1 });
hadithSchema.index({ bookSlug: 1, hadithNumber: 1 }, { unique: true });
hadithSchema.index({ grade: 1 });
hadithSchema.index({ bookName: 'text', arabicText: 'text', translationEn: 'text', translationUr: 'text', translationBn: 'text', keywords: 'text' });
hadithSchema.index({ narrator: 1 });

module.exports = mongoose.model('Hadith', hadithSchema);

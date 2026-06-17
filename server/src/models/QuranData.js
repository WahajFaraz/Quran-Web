const mongoose = require('mongoose');

const ayahSchema = new mongoose.Schema(
  {
    ayahNumber: { type: Number, required: true },
    arabicText: { type: String, required: true },
    translationEn: { type: String, default: '' },
    translationUr: { type: String, default: '' },
    translationBn: { type: String, default: '' },
    tafseerIbnKathir: { type: String, default: '' },
    tafseerMuyassar: { type: String, default: '' },
    sajdah: { type: Boolean, default: false },
    ruku: { type: Number, default: 0 },
    manzil: { type: Number, default: 0 },
    hizbQuarter: { type: Number, default: 0 },
    juz: { type: Number, required: true },
    page15Line: { type: Number, default: 0 },
    page16Line: { type: Number, default: 0 },
    page17Line: { type: Number, default: 0 },
    page21Line: { type: Number, default: 0 },
    audioUrl: { type: String, default: '' },
    audioUrls: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { _id: false }
);

const surahSchema = new mongoose.Schema(
  {
    surahNumber: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 114,
    },
    surahName: {
      type: String,
      required: true,
      trim: true,
    },
    surahNameArabic: {
      type: String,
      required: true,
      trim: true,
    },
    surahNameEnglish: {
      type: String,
      required: true,
      trim: true,
    },
    revelationType: {
      type: String,
      enum: ['Meccan', 'Medinan'],
      required: true,
    },
    totalAyahs: {
      type: Number,
      required: true,
    },
    paraNumber: {
      type: Number,
      default: 1,
    },
    pages: {
      type: String,
      default: '',
    },
    ayahs: [ayahSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

surahSchema.index({ paraNumber: 1 });
surahSchema.index({ 'ayahs.ayahNumber': 1 });
surahSchema.index({ 'ayahs.juz': 1 });
surahSchema.index({ surahName: 'text', surahNameArabic: 'text', surahNameEnglish: 'text' });
surahSchema.index({ 'ayahs.arabicText': 'text', 'ayahs.translationEn': 'text', 'ayahs.translationUr': 'text', 'ayahs.translationBn': 'text' });

module.exports = mongoose.model('QuranData', surahSchema);

const mongoose = require('mongoose');

const aalimSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    bio: {
      type: String,
      maxlength: [2000, 'Bio cannot exceed 2000 characters'],
      default: '',
    },
    specialization: {
      type: [String],
      default: [],
    },
    sanad: [
      {
        title: { type: String, required: true },
        url: { type: String, required: true },
        publicId: { type: String },
        issuedBy: { type: String },
        year: { type: Number },
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    verifiedAt: Date,
    ratings: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalAnswers: {
      type: Number,
      default: 0,
    },
    qualifications: {
      type: String,
      maxlength: [1000, 'Qualifications cannot exceed 1000 characters'],
      default: '',
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      default: 0,
    },
    languages: {
      type: [String],
      default: [],
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

aalimSchema.index({ isVerified: 1 });
aalimSchema.index({ specialization: 1 });
aalimSchema.index({ ratings: -1 });

module.exports = mongoose.model('Aalim', aalimSchema);

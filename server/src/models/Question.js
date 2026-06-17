const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [10, 'Title must be at least 10 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      minlength: [20, 'Content must be at least 20 characters'],
      maxlength: [10000, 'Content cannot exceed 10000 characters'],
    },
    category: {
      type: String,
      enum: {
        values: ['aqeedah', 'fiqh', 'tafseer', 'hadith', 'seerah', 'general'],
        message: 'Invalid category',
      },
      required: [true, 'Category is required'],
    },
    tags: {
      type: [String],
      default: [],
    },
    isAnswered: {
      type: Boolean,
      default: false,
    },
    isModerated: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: {
        values: ['open', 'answered', 'closed'],
        message: 'Status must be open, answered, or closed',
      },
      default: 'open',
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

questionSchema.virtual('answers', {
  ref: 'Answer',
  localField: '_id',
  foreignField: 'questionId',
});

questionSchema.index({ category: 1, status: 1 });
questionSchema.index({ userId: 1, createdAt: -1 });
questionSchema.index({ title: 'text', content: 'text', tags: 'text' });
questionSchema.index({ viewCount: -1 });
questionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Question', questionSchema);

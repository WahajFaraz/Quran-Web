const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    aalimId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    aalimName: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Answer content is required'],
      minlength: [20, 'Answer must be at least 20 characters'],
      maxlength: [20000, 'Answer cannot exceed 20000 characters'],
    },
    evidences: [
      {
        type: {
          type: String,
          enum: ['quran', 'hadith', 'ijma', 'qiyas', 'other'],
        },
        text: String,
        reference: String,
      },
    ],
    isAccepted: {
      type: Boolean,
      default: false,
    },
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    downvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    attachments: [
      {
        url: String,
        publicId: String,
        type: {
          type: String,
          enum: ['image', 'pdf', 'audio'],
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

answerSchema.index({ questionId: 1, createdAt: -1 });
answerSchema.index({ aalimId: 1, createdAt: -1 });
answerSchema.index({ isAccepted: 1 });

module.exports = mongoose.model('Answer', answerSchema);

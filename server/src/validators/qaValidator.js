const { body, param, query } = require('express-validator');

const createQuestionValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 10, max: 200 })
    .withMessage('Title must be between 10 and 200 characters'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 20, max: 10000 })
    .withMessage('Content must be between 20 and 10000 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['aqeedah', 'fiqh', 'tafseer', 'hadith', 'seerah', 'general'])
    .withMessage('Invalid category'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
];

const submitAnswerValidation = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Answer content is required')
    .isLength({ min: 20, max: 20000 })
    .withMessage('Answer must be between 20 and 20000 characters'),
  body('evidences')
    .optional()
    .isArray()
    .withMessage('Evidences must be an array'),
  body('evidences.*.type')
    .optional()
    .isIn(['quran', 'hadith', 'ijma', 'qiyas', 'other'])
    .withMessage('Invalid evidence type'),
];

const voteValidation = [
  param('id')
    .notEmpty()
    .withMessage('ID is required')
    .isMongoId()
    .withMessage('Invalid ID format'),
  body('voteType')
    .notEmpty()
    .withMessage('Vote type is required')
    .isIn(['upvote', 'downvote'])
    .withMessage('Vote must be upvote or downvote'),
];

module.exports = {
  createQuestionValidation,
  submitAnswerValidation,
  voteValidation,
};

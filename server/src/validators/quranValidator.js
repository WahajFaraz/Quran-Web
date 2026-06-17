const { body, query, param } = require('express-validator');

const addBookmarkValidation = [
  body('surahNumber')
    .notEmpty()
    .withMessage('Surah number is required')
    .isInt({ min: 1, max: 114 })
    .withMessage('Surah number must be between 1 and 114'),
  body('ayahNumber')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Ayah number must be a positive integer'),
  body('type')
    .notEmpty()
    .withMessage('Bookmark type is required')
    .isIn(['ayah', 'page', 'surah', 'juz'])
    .withMessage('Type must be ayah, page, surah, or juz'),
  body('note')
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage('Note cannot exceed 500 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
];

const searchQuranValidation = [
  query('q')
    .notEmpty()
    .withMessage('Search query is required')
    .isString()
    .isLength({ min: 1 })
    .withMessage('Search query cannot be empty'),
  query('language')
    .optional()
    .isIn(['en', 'ur', 'bn', 'ar'])
    .withMessage('Language must be en, ur, bn, or ar'),
];

const getAyahValidation = [
  param('surahNumber')
    .notEmpty()
    .withMessage('Surah number is required')
    .isInt({ min: 1, max: 114 })
    .withMessage('Surah number must be between 1 and 114'),
  param('ayahNumber')
    .notEmpty()
    .withMessage('Ayah number is required')
    .isInt({ min: 1 })
    .withMessage('Ayah number must be a positive integer'),
];

module.exports = {
  addBookmarkValidation,
  searchQuranValidation,
  getAyahValidation,
};

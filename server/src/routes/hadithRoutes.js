const express = require('express');
const router = express.Router();
const hadithController = require('../controllers/hadithController');

router.get('/books', hadithController.getBooks);
router.get('/books/:bookSlug/chapters', hadithController.getChapters);
router.get('/books/:bookSlug/chapters/:chapterNumber', hadithController.getHadithByChapter);
router.get('/hadith/:id', hadithController.getHadith);
router.get('/search', hadithController.searchHadith);
router.get('/random', hadithController.getRandomHadith);
router.get('/grade/:grade', hadithController.getHadithByGrade);

module.exports = router;

const express = require('express');
const router = express.Router();
const quranController = require('../controllers/quranController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  addBookmarkValidation,
  searchQuranValidation,
  getAyahValidation,
} = require('../validators/quranValidator');

router.get('/surahs', quranController.getSurahs);
router.get('/surahs/:id', quranController.getSurah);
router.get('/all', quranController.getAllAyahs);
router.get('/juz/:id', quranController.getJuz);
router.get('/ayah/:surahNumber/:ayahNumber', getAyahValidation, validate, quranController.getAyah);
router.get('/search', searchQuranValidation, validate, quranController.searchQuran);
router.get('/tafseer/:surahNumber/:ayahNumber', quranController.getTafseer);
router.get('/audio/:surahNumber/:qariId', quranController.getAudio);

router.get('/bookmarks', protect, quranController.getBookmarks);
router.post('/bookmarks', protect, addBookmarkValidation, validate, quranController.addBookmark);
router.delete('/bookmarks/:id', protect, quranController.removeBookmark);

router.get('/reading-history', protect, quranController.getReadingHistory);
router.post('/reading-position', protect, quranController.saveReadingPosition);
router.get('/last-read', protect, quranController.getLastRead);

module.exports = router;

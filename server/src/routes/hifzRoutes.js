const express = require('express');
const router = express.Router();
const hifzController = require('../controllers/hifzController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/progress', hifzController.getProgress);
router.post('/records', hifzController.addRecord);
router.put('/records/:id', hifzController.updateRecord);
router.delete('/records/:id', hifzController.deleteRecord);
router.get('/records/:surahNumber', hifzController.getRecordsBySurah);
router.get('/goals', hifzController.getDailyGoal);
router.put('/goals', hifzController.updateDailyGoal);
router.get('/revision', hifzController.getRevisionSchedule);
router.get('/streaks', hifzController.getStreakInfo);

module.exports = router;

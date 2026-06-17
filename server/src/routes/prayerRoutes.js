const express = require('express');
const router = express.Router();
const prayerController = require('../controllers/prayerController');
const { protect } = require('../middleware/auth');

router.get('/times', prayerController.getPrayerTimes);
router.get('/qibla', prayerController.getQiblaDirection);
router.get('/masjids', prayerController.getNearbyMasjids);
router.get('/azan', prayerController.getAzanSchedule);
router.post('/location', protect, prayerController.setLocationPreference);

module.exports = router;

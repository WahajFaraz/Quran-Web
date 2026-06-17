const express = require('express');
const router = express.Router();
const aalimController = require('../controllers/aalimController');
const { protect, authorize } = require('../middleware/auth');
const { certificateUpload } = require('../middleware/upload');

router.get('/aalims', aalimController.getAalims);

router.post('/register', protect, aalimController.registerAsAalim);
router.get('/profile', protect, aalimController.getAalimProfile);
router.put('/profile', protect, aalimController.updateAalimProfile);
router.get('/stats', protect, aalimController.getAalimStats);
router.get('/answers', protect, aalimController.getAalimAnswers);

router.post('/certificates', protect, certificateUpload.single('certificate'), aalimController.uploadCertificate);
router.delete('/certificates/:id', protect, aalimController.deleteCertificate);

router.put('/:id/verify', protect, authorize('admin'), aalimController.verifyAalim);

module.exports = router;

const express = require('express');
const router = express.Router();
const { sendMessage, submitFeedback } = require('../controllers/contactController');

router.post('/send', sendMessage);
router.post('/feedback', submitFeedback);

module.exports = router;

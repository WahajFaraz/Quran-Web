const express = require('express');
const router = express.Router();
const { subscribe, unsubscribe } = require('../controllers/subscriberController');

router.post('/subscribe', subscribe);
router.delete('/unsubscribe/:email', unsubscribe);

module.exports = router;

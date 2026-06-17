const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/dashboard/stats', adminController.getDashboardStats);
router.get('/users', adminController.manageUsers);
router.put('/users/:id', adminController.banUser);
router.get('/aalims/pending', adminController.verifyAalims_admin);
router.put('/aalims/:id/verify', adminController.approveAalim);
router.get('/reports', adminController.getContentReports);
router.get('/logs', adminController.getSystemLogs);
router.delete('/content/:id', adminController.deleteContent);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { getMyNotifications, markAsRead, getAdminNotifications } = require('../controllers/notificationController');

// @desc    Get user-specific notifications
// @route   GET /api/notifications
router.get('/', protect, getMyNotifications);

// @desc    Mark notifications as read
// @route   PUT /api/notifications/read
router.put('/read', protect, markAsRead);

// @desc    Get Admin Alerts
// @route   GET /api/notifications/admin
router.get('/admin', protect, adminOnly, getAdminNotifications);

// Legacy/Compatibility routes if needed (aliasing)
router.get('/:userId', protect, getMyNotifications);
router.put('/read/:userId', protect, markAsRead);

module.exports = router;
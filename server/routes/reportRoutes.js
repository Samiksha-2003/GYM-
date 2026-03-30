const express = require('express');
const router = express.Router();
const { getReportStats } = require('../controllers/reportController'); 
const { protect, adminOnly } = require('../middleware/authMiddleware'); // FIXED: Import adminOnly

// @route   GET /api/reports/stats
// @desc    Get real-time analytics for Admin Dashboard
// @access  Private/Admin
// FIXED: Use adminOnly here to prevent crash
router.get('/stats', protect, adminOnly, getReportStats);

module.exports = router;
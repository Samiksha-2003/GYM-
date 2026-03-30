const express = require('express');
const { getProfile, purchasePlan } = require('../controllers/memberController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/profile', protect, getProfile);
router.post('/purchase', protect, purchasePlan);

module.exports = router;
const express = require('express');
const router = express.Router();
const { 
  assignSubscription, 
  getSubscriptionStatus, 
  cancelSubscription 
} = require('../controllers/subscriptionController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/roleMiddleware');

// Admin: Assign or Cancel manually
router.post('/assign', protect, admin, assignSubscription);
router.put('/cancel', protect, admin, cancelSubscription);

// Protected: Check status (User checks own, Admin checks anyone)
router.get('/status/:userId', protect, getSubscriptionStatus);

module.exports = router;
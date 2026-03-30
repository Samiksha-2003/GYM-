// const express = require('express');
// const router = express.Router();
// const { protect, admin } = require('../middleware/authMiddleware');
// const { 
//   getAllPayments, 
//   getMyPayments,
//   createRazorpayOrder, 
//   verifyRazorpayPayment 
// } = require('../controllers/paymentController');

// // Admin: Get All Payments
// router.get('/', protect, admin, getAllPayments);

// // Member: Get My Payments
// router.get('/my', protect, getMyPayments);

// // Razorpay: Create Order
// router.post('/razorpay/order', protect, createRazorpayOrder);

// // Razorpay: Verify Payment
// router.post('/razorpay/verify', protect, verifyRazorpayPayment);

// module.exports = router;

const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');

// 1. Import Controller Functions
// These names MUST match module.exports in paymentController.js
const {
  getAllPayments,
  createPayment,
  getMyPayments // Import this
} = require('../controllers/paymentController');

// 2. Define Routes
// GET /api/payments - Admin only
router.get('/', protect, adminOnly, getAllPayments);

// GET /api/payments/my - Member only
router.get('/my', protect, getMyPayments);

// POST /api/payments - Protected
// This is likely where it was crashing (Line 12)
router.post('/', protect, createPayment);

// GET /api/payments/revenue - Admin only
router.get('/revenue', protect, adminOnly, require('../controllers/paymentController').getRevenueStats);

module.exports = router;
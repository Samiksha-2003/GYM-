// const express = require('express');
// const router = express.Router();
// const { protect, admin } = require('../middleware/authMiddleware');

// // IMPORT ACTIONS (Make sure names match Controller exactly)
// const { 
//   getAllPlans,  // <--- Changed from 'getPlans' to 'getAllPlans'
//   createPlan, 
//   deletePlan, 
//   resetPlans 
// } = require('../controllers/planController');

// // @route   GET /api/plans
// // @desc    Get all plans
// router.get('/', getAllPlans); // <--- Use the correct variable here

// // @route   POST /api/plans
// // @desc    Create a plan (Admin)
// router.post('/', protect, admin, createPlan);

// // @route   DELETE /api/plans/:id
// // @desc    Delete a plan (Admin)
// router.delete('/:id', protect, admin, deletePlan);

// // @route   GET /api/plans/reset-defaults
// // @desc    Reset to default plans (Admin)
// router.get('/reset-defaults', resetPlans);

// module.exports = router;

const express = require('express');
const router = express.Router();
// Import middleware safely
const { protect, adminOnly } = require('../middleware/authMiddleware');

// 1. Import Controller Functions
// These names MUST match what is inside module.exports in planController.js
const {
  getAllPlans,
  createPlan
} = require('../controllers/planController');

// 2. Define Routes
// GET /api/plans - Public
router.get('/', getAllPlans);

// POST /api/plans - Admin only (This was likely Line 19 crashing)
// POST /api/plans - Admin only
router.post('/', protect, adminOnly, createPlan);

// PUT /api/plans/:id - Admin only
router.put('/:id', protect, adminOnly, require('../controllers/planController').updatePlan);

// DELETE /api/plans/:id - Admin only
router.delete('/:id', protect, adminOnly, require('../controllers/planController').deletePlan);

module.exports = router;
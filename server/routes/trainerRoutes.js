const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// GET /api/trainers - list trainers (protected)
router.get('/', protect, async (req, res) => {
  try {
    const trainers = await User.find({ role: 'trainer' }).select('name email avatar');
    res.json(trainers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/trainers/:id - get trainer profile (protected)
// GET members assigned to a specific trainer
router.get('/:trainerId/members', async (req, res) => {
  try {
    // Finds all users where the 'trainer' field matches the ID
    const members = await User.find({ trainer: req.params.trainerId, role: 'member' });
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

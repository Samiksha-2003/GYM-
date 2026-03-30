const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Error fetching users" });
  }
});

// --- NEW MEMBERS ROUTE ---
router.get('/members', protect, async (req, res) => {
  try {
    const members = await User.find({ role: 'member' }).select('-password');
    res.json(members);
  } catch (err) {
    console.error("Fetch members error:", err);
    res.status(500).json({ message: "Failed to fetch members" });
  }
});

// --- NEW GET PROFILE ROUTE ---
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      if (req.body.name) user.name = req.body.name;
      if (req.body.photo) user.photo = req.body.photo; // Explicitly save the photo
      if (req.body.height) user.height = req.body.height;
      if (req.body.weight) user.weight = req.body.weight;
      if (req.body.dob) user.dob = req.body.dob;
      if (req.body.age) user.age = req.body.age;

      const updatedUser = await user.save();
      res.json(updatedUser);
    }
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
});

// --- 2. THE ID ROUTE (General) ---
router.put('/:id', protect, async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
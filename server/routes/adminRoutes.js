const mongoose = require('mongoose');
const express = require('express');

const router = express.Router();

const { createTrainerAccount } = require('../controllers/adminController');

const { protect, adminOnly } = require('../middleware/authMiddleware');



// Matches the 500 error path in your console: POST /api/admin/trainers

router.post('/trainers', protect, adminOnly, createTrainerAccount);
const { renewMember } = require('../controllers/adminController');
router.put('/renew-member/:id', protect, adminOnly, renewMember);

// GET: Recent Assignments (Workout + Diet)
router.get('/assignments', protect, adminOnly, async (req, res) => {
  try {
    const { Workout, Diet } = require('../models/Services');

    // Fetch latest assigned workouts
    const workouts = await Workout.find({ status: 'assigned' })
      .sort({ requestDate: -1 })
      .limit(10)
      .populate('user', 'name')
      .populate('assignedTrainer', 'name')
      .lean();

    // Fetch latest assigned diets
    const diets = await Diet.find({ status: 'assigned' })
      .sort({ _id: -1 }) // Sort by creation time (ObjectId)
      .limit(10)
      .populate('user', 'name')
      .populate('assignedTrainer', 'name')
      .lean();

    // Normalize and Merge
    const combined = [
      ...workouts.map(w => ({
        id: w._id,
        type: 'Workout Plan',
        trainer: w.assignedTrainer?.name || 'Unknown',
        client: w.user?.name || 'Unknown',
        date: w.requestDate || new Date()
      })),
      ...diets.map(d => ({
        id: d._id,
        type: 'Diet Plan',
        trainer: d.assignedTrainer?.name || 'Unknown',
        client: d.user?.name || 'Unknown',
        date: d._id.getTimestamp()
      }))
    ];

    // Sort by date descending
    combined.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(combined.slice(0, 15)); // Return top 15
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching assignments" });
  }
});

// PUT: Assign a trainer to a member

router.put('/assign-trainer', async (req, res) => {

  const { memberId, trainerId } = req.body;

  try {

    const updatedMember = await User.findByIdAndUpdate(

      memberId,

      { trainer: trainerId },

      { new: true }

    );

    res.json({ message: `Assigned ${updatedMember.name} to trainer.` });

  } catch (err) {

    res.status(400).json({ message: err.message });

  }

});

module.exports = router;
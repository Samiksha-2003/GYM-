const express = require('express');
const router = express.Router();
const { Workout, Diet, PT } = require('../models/Services');
const User = require('../models/User');
const Notification = require('../models/Notification'); // Ensure Notification model is imported
const { protect } = require('../middleware/authMiddleware');

// 1. GET ALL REQUESTS (For Admin & Trainer Dashboards)
// GET USER STATUS
router.get('/status/:userId', protect, async (req, res) => {
  try {
    // Find the LATEST record specifically for this user
    const workout = await Workout.findOne({ user: req.params.userId }).sort({ requestDate: -1 });
    const diet = await Diet.findOne({ user: req.params.userId }).sort({ _id: -1 });
    const pt = await PT.findOne({ user: req.params.userId }).sort({ _id: -1 });

    res.json({
      // If no record is found in DB, explicitly return status: 'none'
      workout: workout ? workout : { status: 'none' },
      diet: diet ? diet : { status: 'none' },
      pt: pt ? pt : { status: 'none' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. GET USER STATUS (For Member Dashboard)
router.get('/status/:userId', protect, async (req, res) => {
  try {
    const workout = await Workout.findOne({ user: req.params.userId }).sort({ requestDate: -1 });
    const diet = await Diet.findOne({ user: req.params.userId }).sort({ _id: -1 });
    const pt = await PT.findOne({ user: req.params.userId }).sort({ _id: -1 });

    const user = await User.findById(req.params.userId);

    res.json({
      workout: workout || { status: 'none' },
      diet: user?.services?.diet || diet || { status: 'none' },
      pt: pt || { status: 'none' }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. REQUEST WORKOUT
// 3. REQUEST WORKOUT
router.post('/workout', protect, async (req, res) => {
  try {
    const { userId, trainerId } = req.body;

    // Create Workout with assigned trainer
    const newWorkout = await Workout.create({
      user: userId,
      assignedTrainer: trainerId,
      status: 'requested'
    });

    // Notify the selected trainer
    if (trainerId) {
      await Notification.create({
        user: trainerId,
        message: `💪 New Workout Request from a Client`,
        type: 'workout_request',
        read: false
      });
    }

    res.json(newWorkout);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. UNLOCK DIET PLAN & NOTIFY SELECTED TRAINER
router.post('/diet', protect, async (req, res) => {
  try {
    const { userId, metrics } = req.body;

    // 1. Create Diet record with the chosen trainer
    const newDiet = await Diet.create({
      user: userId,
      assignedTrainer: metrics.trainerId, // Critical: Saves selected coach
      status: 'paid',
      weight: metrics.weight,
      height: metrics.height,
      targetWeight: metrics.targetWeight,
      nutritionGoal: metrics.goal,
      dietType: metrics.dietType,
      activityLevel: metrics.activityLevel
    });

    // 2. CREATE NOTIFICATION FOR THE SELECTED TRAINER
    // This ensures it shows up on the specific coach's dashboard
    await Notification.create({
      user: metrics.trainerId, // Targets the coach selected in Sanika's modal
      message: `🍎 Diet Plan Request: ${metrics.goal} from Sanika`,
      type: 'diet_request',
      read: false
    });

    // 3. Update User status for frontend lock removal
    await User.findByIdAndUpdate(userId, {
      $set: { "services.diet.status": "paid" }
    });

    res.status(201).json({ success: true, message: "Diet Unlocked & Coach Notified" });
  } catch (err) {
    console.error("Notification Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 5. PT ENQUIRY
router.post('/pt', protect, async (req, res) => {
  try {
    const { userId, time, goal } = req.body;
    const newPT = await PT.create({
      user: userId,
      preferredTime: time,
      goal: goal,
      status: 'enquiry'
    });
    res.json(newPT);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// 6. ASSIGN WORKOUT PLAN
router.put('/assign/workout', protect, async (req, res) => {
  try {
    const { userId, planContent } = req.body;

    // Find latest request or create new
    let workout = await Workout.findOne({ user: userId }).sort({ requestDate: -1 });
    if (!workout) {
      workout = await Workout.create({ user: userId });
    }

    workout.planContent = planContent;
    workout.status = 'assigned';
    workout.assignedTrainer = req.user._id;
    await workout.save();

    res.json({ success: true, message: "Workout Assigned" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 7. ASSIGN DIET PLAN (PAID ONLY)
router.put('/assign/diet', protect, async (req, res) => {
  try {
    const { userId, planContent } = req.body;

    // 1. Check User Status
    const user = await User.findById(userId);
    const isPaid = user?.services?.diet?.status === 'paid' || user?.services?.diet?.status === 'assigned';

    if (!isPaid) {
      return res.status(403).json({ message: "Client has not paid for Diet Plan yet." });
    }

    // 2. Update Diet Record
    let diet = await Diet.findOne({ user: userId }).sort({ _id: -1 });
    if (!diet) {
      // Should exist if paid, but safe fallback
      diet = await Diet.create({ user: userId, status: 'paid' });
    }

    diet.planContent = planContent;
    diet.status = 'assigned';
    diet.assignedTrainer = req.user._id; // Track who assigned it
    await diet.save();

    // 3. Update User Status to 'assigned'
    await User.findByIdAndUpdate(userId, {
      $set: { "services.diet.status": "assigned" }
    });

    res.json({ success: true, message: "Diet Plan Assigned" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
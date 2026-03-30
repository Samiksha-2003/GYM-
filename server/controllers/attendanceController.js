// FILE: backend/controllers/attendanceController.js
const Attendance = require('../models/Attendance'); // Now this will work!
const User = require('../models/User');

// @desc    Mark member as present
// @route   POST /api/attendance/checkin
exports.markPresent = async (req, res) => {
  try {
    const { memberId } = req.body;

    // 1. Find the user
    const user = await User.findOne({ memberId });
    if (!user) {
      return res.status(404).json({ message: "Invalid Member ID" });
    }

    // 2. Create the attendance record
    // Now that the Model is exported correctly, .create() will work.
    const attendance = await Attendance.create({
      user: user._id,
      memberName: user.name,
      memberId: user.memberId,
      time: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      // Fix: Wrap setHours in new Date() to ensure it saves as a Date object
      date: new Date(new Date().setHours(0, 0, 0, 0))
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get today's entry log
// @route   GET /api/attendance/today
exports.getTodayLogs = async (req, res) => {
  try {
    const today = new Date(new Date().setHours(0, 0, 0, 0));
    const logs = await Attendance.find({ date: today }).sort({ createdAt: -1 });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch logs" });
  }
};

// @desc    Get attendance history with filters
// @route   GET /api/attendance/history
exports.getHistory = async (req, res) => {
  try {
    const { date } = req.query;
    let query = {};

    if (date) {
      const targetDate = new Date(date); // YYYY-MM-DD
      targetDate.setHours(0, 0, 0, 0);
      query.date = targetDate;
    }

    // Fetch logs sorted by latest first
    const logs = await Attendance.find(query).sort({ date: -1, createdAt: -1 });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch history" });
  }
};
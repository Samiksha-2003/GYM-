// const express = require('express');
// const router = express.Router();
// const Attendance = require('../models/Attendance');
// const { protect, admin, trainer } = require('../middleware/authMiddleware');

// // Mark Attendance
// router.post('/mark', protect, async (req, res) => {
//   const { targetUserId, targetUserRole, status } = req.body;
//   const adminId = req.user._id;
//   const adminRole = req.user.role;

//   // RULE 1: If target is a Trainer, only Admin can mark
//   if (targetUserRole === 'trainer' && adminRole !== 'admin') {
//     return res.status(403).json({ message: "Only Admins can mark Trainer attendance" });
//   }

//   // RULE 2: If target is a Member, Admin OR Trainer can mark
//   if (targetUserRole === 'member' && adminRole !== 'admin' && adminRole !== 'trainer') {
//     return res.status(403).json({ message: "Unauthorized to mark Member attendance" });
//   }

//   try {
//     const record = await Attendance.create({
//       user: targetUserId,
//       markedBy: adminId,
//       status,
//       date: new Date()
//     });
//     res.json(record);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });

// module.exports = router;

// backend/routes/attendance.js

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose'); // <--- ADD THIS LINE
const attendanceController = require('../controllers/attendanceController');

router.post('/checkin', attendanceController.markPresent);
router.get('/today', attendanceController.getTodayLogs);
router.get('/history', attendanceController.getHistory);

module.exports = router;
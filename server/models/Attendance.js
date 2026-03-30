// FILE: backend/models/Attendance.js
const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  },
  memberName: {
    type: String,
    required: true
  },
  memberId: {
    type: String,
    required: true
  },
  date: { 
    type: Date, 
    default: Date.now 
  },
  time: { 
    type: String,
    required: true 
  },
  status: {
    type: String,
    default: 'Present',
    enum: ['Present', 'Absent', 'Late']
  }
}, { timestamps: true });

// ⚠️ CRITICAL FIX: Ensure you use 'module.exports ='
// Do NOT use 'exports.Attendance =' or the controller will crash.
module.exports = mongoose.model('Attendance', AttendanceSchema);
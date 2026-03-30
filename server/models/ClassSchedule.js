const mongoose = require('mongoose');

const ClassScheduleSchema = new mongoose.Schema({
  className: { type: String, required: true }, // e.g. "Morning Yoga"
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  capacity: { type: Number, default: 20 },
  enrolledMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

module.exports = mongoose.model('ClassSchedule', ClassScheduleSchema);
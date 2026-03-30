// const mongoose = require('mongoose');

// const classSchema = mongoose.Schema({
//   className: { type: String, required: true },
//   trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   startTime: { type: Date, required: true },
//   endTime: { type: Date, required: true },
//   capacity: { type: Number, default: 20 },
//   enrolledMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
// }, {
//   timestamps: true,
// });

// module.exports = mongoose.model('Class', classSchema);
const mongoose = require('mongoose'); // <--- THIS WAS MISSING

const classSchema = new mongoose.Schema({
  className: { type: String, required: true },
  trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startTime: { type: Date, required: true },
  duration: { type: Number, default: 60 },
  endTime: { type: Date },
  capacity: { type: Number, default: 20 },
  // ADD THIS: To track who has booked the class
  enrolledMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Class', classSchema);
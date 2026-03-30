const mongoose = require('mongoose');

const equipmentSchema = mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ['Operational', 'Maintenance Needed', 'Out of Order'], default: 'Operational' },
  lastMaintained: { type: Date, default: Date.now },
  category: { type: String, default: 'General' }, // e.g., Cardio, Strength
}, {
  timestamps: true,
});

module.exports = mongoose.model('Equipment', equipmentSchema);
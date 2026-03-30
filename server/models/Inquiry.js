const mongoose = require('mongoose');

const InquirySchema = new mongoose.Schema({
  // Common Fields
  name: { type: String, required: true }, // Used for both Lead Name and Member Name
  
  // Public Lead Fields
  phone: { type: String },
  goal: { type: String },

  // Internal Query Fields
  memberId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  trainerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  message: { type: String },
  
  type: { 
    type: String, 
    enum: ['Public_Lead', 'Internal_Query'], 
    default: 'Public_Lead' 
  },
  
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Inquiry', InquirySchema);
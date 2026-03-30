// const mongoose = require('mongoose');

// // 1. WORKOUT SCHEDULE (FREE)
// const WorkoutSchema = new mongoose.Schema({
//   user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Assigned Trainer
//   status: { type: String, enum: ['requested', 'assigned', 'completed'], default: 'requested' },
//   requestDate: { type: Date, default: Date.now },
//   weeklyPlan: { type: Object }, // Stores JSON data of the schedule
//   trainerNotes: { type: String }
// });

// // 2. DIET PLAN (PAID)
// const DietSchema = new mongoose.Schema({
//   user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   status: { type: String, enum: ['pending_payment', 'paid', 'assigned', 'completed'], default: 'pending_payment' },
//   paymentId: { type: String }, // Stripe/Razorpay ID
//   foodPreferences: { type: String },
//   allergies: { type: String },
//   meals: { type: Object }, // Stores JSON data of meals
//   caloriesTarget: { type: Number }
// });

// // 3. PERSONAL TRAINING (PAID)
// const PTSchema = new mongoose.Schema({
//   user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
//   status: { type: String, enum: ['enquiry', 'contacted', 'active', 'expired'], default: 'enquiry' },
//   preferredTime: { type: String },
//   goal: { type: String },
//   startDate: { type: Date },
//   endDate: { type: Date }
// });

// module.exports = {
//   Workout: mongoose.model('Workout', WorkoutSchema),
//   Diet: mongoose.model('Diet', DietSchema),
//   PT: mongoose.model('PT', PTSchema)
// };

const mongoose = require('mongoose');

// WORKOUT SCHEMA
const WorkoutSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTrainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['requested', 'assigned', 'completed'], default: 'requested' },
  requestDate: { type: Date, default: Date.now },
  planContent: { type: String } // Stores the actual workout plan text
});

// DIET SCHEMA
const DietSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTrainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['pending_payment', 'paid', 'assigned'], default: 'pending_payment' },
  foodPreferences: { type: String },
  planContent: { type: String } // Stores the actual diet plan text
});

// PT SCHEMA
const PTSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['enquiry', 'contacted', 'active'], default: 'enquiry' },
  preferredTime: { type: String },
  goal: { type: String }
});

module.exports = {
  Workout: mongoose.model('Workout', WorkoutSchema),
  Diet: mongoose.model('Diet', DietSchema),
  PT: mongoose.model('PT', PTSchema)
};
const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
  // Link to the User who owns this subscription
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Link to the Plan they purchased (e.g., "Gold Monthly")
  plan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Plan',
    required: true
  },

  // Validity Dates
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    required: true
  },

  // Status tracking
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled', 'pending'],
    default: 'active'
  },

  // Reference to the Payment Transaction (Audit trail)
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },

  // Future-proofing: For auto-charging credit cards later
  autoRenew: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Pre-save Middleware: Automatically expire subscription if date passed
SubscriptionSchema.pre('save', function(next) {
  if (this.endDate < new Date() && this.status === 'active') {
    this.status = 'expired';
  }
  next();
});

module.exports = mongoose.model('Subscription', SubscriptionSchema);
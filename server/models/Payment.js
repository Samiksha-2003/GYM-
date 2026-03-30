const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  type: { type: String, enum: ['membership', 'product', 'class'], default: 'membership' },
  status: { type: String, enum: ['completed', 'pending', 'failed'], default: 'completed' },
  transactionId: String, // From Stripe/Razorpay
  invoiceUrl: String // Link to generated PDF
});

module.exports = mongoose.model('Payment', PaymentSchema);
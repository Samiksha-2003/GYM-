const User = require('../models/User');
const Plan = require('../models/Plan');
const Payment = require('../models/Payment');

// @desc    Get User Profile & History
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).populate('currentSubscription.planId');
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
};

// @desc    Buy/Renew Membership
const purchasePlan = async (req, res) => {
  const { planId, paymentId } = req.body; // paymentId comes from frontend (Stripe)
  const user = await User.findById(req.user._id);
  const plan = await Plan.findById(planId);

  if (!plan) return res.status(404).json({ message: 'Plan not found' });

  // 1. Create Payment Record
  await Payment.create({
    user: user._id,
    amount: plan.price,
    type: 'membership',
    transactionId: paymentId,
    status: 'completed'
  });

  // 2. Calculate Expiry
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(startDate.getDate() + plan.durationDays);

  // 3. Update User Subscription
  user.currentSubscription = {
    planId: plan._id,
    startDate: startDate,
    endDate: endDate,
    status: 'active'
  };

  await user.save();
  res.json({ message: 'Plan activated successfully', subscription: user.currentSubscription });
};

module.exports = { getProfile, purchasePlan };
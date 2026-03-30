const User = require('../models/User');
const Plan = require('../models/Plan');
const { addDays } = require('../utils/dateHelpers'); // Using the helper we created

// @desc    Assign a plan to a user (Manual Admin override or after Payment)
// @route   POST /api/subscriptions/assign
const assignSubscription = async (req, res) => {
  try {
    const { userId, planId } = req.body;

    const user = await User.findById(userId);
    const plan = await Plan.findById(planId);

    if (!user || !plan) {
      return res.status(404).json({ message: 'User or Plan not found' });
    }

    // Calculate Expiry using our Util
    const startDate = new Date();
    const endDate = addDays(startDate, plan.durationDays);

    // Update User's Subscription Field
    user.currentSubscription = {
      planId: plan._id,
      startDate: startDate,
      endDate: endDate,
      status: 'active'
    };

    await user.save();

    res.json({
      message: `Subscription assigned: ${plan.name}`,
      subscription: user.currentSubscription
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error assigning subscription' });
  }
};

// @desc    Get subscription status of specific user
// @route   GET /api/subscriptions/status/:userId
const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('currentSubscription.planId');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const sub = user.currentSubscription;
    
    // Check if expired
    if (sub.endDate && new Date() > new Date(sub.endDate)) {
        sub.status = 'expired';
        await user.save(); // Update status in DB automatically
    }

    res.json(sub);

  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching status' });
  }
};

// @desc    Cancel/Revoke a subscription
// @route   PUT /api/subscriptions/cancel
const cancelSubscription = async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: 'User not found' });

    user.currentSubscription.status = 'inactive';
    await user.save();

    res.json({ message: 'Subscription cancelled successfully' });

  } catch (error) {
    res.status(500).json({ message: 'Server Error cancelling subscription' });
  }
};

module.exports = { assignSubscription, getSubscriptionStatus, cancelSubscription };
const Payment = require('../models/Payment');
const User = require('../models/User');

// @desc    Get all payments (Admin)
// @route   GET /api/payments
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('user', 'name email memberId')
      .sort({ date: -1 }); // Newest first
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching payments' });
  }
};

// @desc    Get my payments (Member)
// @route   GET /api/payments/my
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).sort({ date: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: 'Server Error fetching user payments' });
  }
};

// @desc    Process a new payment (Simulation or Manual Entry)
// @route   POST /api/payments
const createPayment = async (req, res) => {
  try {
    const { userId, amount, paymentMode, type, plan, durationMonths } = req.body;

    // 1. Create Payment Record
    const newPayment = await Payment.create({
      user: userId,
      amount,
      type: type || 'membership',
      status: 'completed',
      transactionId: `TXN_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      paymentMode: paymentMode || 'Cash', // Add schema support if needed or store in metadata
      date: new Date()
    });

    // 3. Emit Live Notification to Admin (Socket.io)
    const io = req.app.get('io'); // Access io instance if set in app
    // If not set, we might need to export io from server.js or attach it to req in middleware
    // Assuming standard express setup where app.set('io', io) is done or we import it.
    // However, since server.js defines io but doesn't explicitly app.set('io'), let's rely on a global or passing it around.
    // A common pattern is req.app.get('io'). Let's ensure server.js does this.
    if (req.app.get('io')) {
      req.app.get('io').emit('payment_success', {
        message: `💰 New Payment: ₹${amount} received from ${userId ? 'Member' : 'Guest'}`,
        amount,
        type: 'payment'
      });
    }

    // 2. Update User Membership automatically if it's a membership payment
    if (userId && type === 'membership') {
      const user = await User.findById(userId);
      if (user) {
        // Calculate new dates
        const startDate = new Date();
        const endDate = new Date();

        if (req.body.durationDays) {
          endDate.setDate(startDate.getDate() + parseInt(req.body.durationDays));
        } else {
          // Fallback based on name
          let months = 1;
          if (plan?.toLowerCase().includes('year')) months = 12;
          else if (plan?.toLowerCase().includes('half')) months = 6;
          else if (plan?.toLowerCase().includes('quart')) months = 3;

          endDate.setMonth(startDate.getMonth() + months);
        }

        user.membershipDetails = {
          plan: plan || user.membershipDetails.plan,
          startDate: startDate,
          endDate: endDate,
          amount: amount,
          paymentMode: paymentMode || 'Cash',
          receiptNumber: newPayment.transactionId,
          status: 'Active'
        };
        await user.save();
      }
    }

    res.status(201).json({
      success: true,
      message: "Payment processed & Membership Updated",
      payment: newPayment
    });

  } catch (err) {
    console.error("Payment Error:", err);
    res.status(500).json({ message: "Payment processing failed", error: err.message });
  }
};

// @desc    Get Revenue Statistics (Admin)
// @route   GET /api/payments/revenue
const getRevenueStats = async (req, res) => {
  try {
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Get revenue for last 7 days for the chart
    const receivedRevenue = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          date: { $gte: new Date(new Date().setDate(new Date().getDate() - 7)) }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          revenue: { $sum: "$amount" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      totalRevenue: totalRevenue[0]?.total || 0,
      chartData: receivedRevenue.map(r => ({
        name: new Date(r._id).toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: r.revenue
      }))
    });

  } catch (error) {
    console.error("Revenue Stats Error:", error);
    res.status(500).json({ message: 'Server Error fetching revenue stats' });
  }
};

module.exports = {
  getAllPayments,
  getMyPayments,
  createPayment,
  getRevenueStats
};
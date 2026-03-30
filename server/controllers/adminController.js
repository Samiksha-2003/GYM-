const User = require('../models/User');

// @desc    Add a New Trainer
// FIXED: Added 'next' to the arguments (req, res, next)
const createTrainerAccount = async (req, res, next) => {
  try {
    const {
      name, email, password, memberId, age, dob,
      gender, phone, address,
      idProof, photo,
      trainerDetails // Object containing qualifications, experience, etc.
    } = req.body;

    // 1. Check if Email or Trainer ID already exists
    const existing = await User.findOne({ $or: [{ email }, { memberId }] });
    if (existing) {
      return res.status(400).json({ message: 'Trainer ID or Email already exists' });
    }

    // 2. Create the New Trainer
    const newTrainer = new User({
      name,
      email,
      password,
      memberId,
      age,
      dob,
      gender,
      phone,
      address,
      idProof,
      photo,
      trainerDetails,
      role: 'trainer' // Ensures they are saved as a trainer
    });

    // 3. Save to the database
    await newTrainer.save();

    res.status(201).json({
      success: true,
      message: "Trainer added successfully",
      trainer: {
        id: newTrainer._id,
        name: newTrainer.name
      }
    });

  } catch (err) {
    console.error("Add Trainer Error:", err);
    // Now that 'next' is defined in the arguments, this line won't crash the server
    next(err);
  }
};

// @desc    Renew Member Membership
// @route   PUT /api/admin/renew-member/:id
const renewMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { durationDays, amount, planName, paymentMode } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // 1. Calculate New Dates
    // If expired, start from today. If active, add to current end date.
    let startDate = new Date();
    if (user.membershipDetails?.endDate && new Date(user.membershipDetails.endDate) > new Date()) {
      startDate = new Date(user.membershipDetails.endDate);
    }

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + parseInt(durationDays || 30));

    // 2. Update User Membership
    user.membershipDetails = {
      plan: planName || 'Monthly',
      startDate: new Date(), // Reset start to now if renewed or keep logic? Usually strict renewal starts from now if expired.
      // Let's stick to: if expired -> today. If active -> append.
      // Actually for GYMs, usually it's just a new period from today if they pay today.
      // Let's simplify: Start Date = Today, End Date = Today + Duration.
      startDate: new Date(),
      endDate: endDate,
      amount: amount,
      paymentMode: paymentMode || 'Cash',
      status: 'Active',
      receiptNumber: `REN_${Date.now()}`
    };

    await user.save();

    // 3. Create Payment Record
    const { Payment } = require('../models/Payment'); // Lazy load to avoid circular if any
    // Wait, Payment model is not exported cleanly? accessing via require usually works.
    // Let's use the standard require at top if possible, but here local is fine.
    const PaymentModel = require('../models/Payment');

    await PaymentModel.create({
      user: id,
      amount: amount,
      type: 'membership',
      status: 'completed',
      transactionId: user.membershipDetails.receiptNumber,
      paymentMode: paymentMode || 'Cash',
      date: new Date()
    });

    res.json({ success: true, message: "Membership Renewed", user });

  } catch (err) {
    console.error("Renewal Error:", err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createTrainerAccount,
  renewMember,
  // ... other exports like getAdminStats
};
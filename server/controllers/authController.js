const User = require('../models/User');
const Payment = require('../models/Payment');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');

// Google client (will read CLIENT ID from env)
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const {
      name, email, password, role, dob, age, goal, gender, phone, address,
      emergencyContact, healthInfo, membershipDetails, trainingPreference,
      agreements, lockerNumber, idProof, trainerAssigned
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user
    const user = await User.create({
      name, email, password, role: role ? role.toLowerCase() : 'member',
      dob, age, goal,
      gender, phone, address,
      emergencyContact, healthInfo, membershipDetails, trainingPreference,
      agreements, lockerNumber, idProof,
      trainerAssigned: trainerAssigned || undefined,
      photo: null
    });

    // --- 1. Calculate Membership Dates if Plan Selected ---
    if (membershipDetails && membershipDetails.plan) {
      const startDate = new Date();
      const endDate = new Date();
      let months = 1;

      // Determine duration based on plan name
      const pName = membershipDetails.plan.toLowerCase();
      if (pName.includes('year')) months = 12;
      else if (pName.includes('half')) months = 6;
      else if (pName.includes('quart')) months = 3;

      endDate.setMonth(startDate.getMonth() + months);

      // Update user with calculated dates
      user.membershipDetails = {
        ...membershipDetails,
        startDate: startDate,
        endDate: endDate,
        status: 'Active'
      };
      await user.save();
    }

    // Create Payment Record (Membership Fee)
    if (user && membershipDetails && membershipDetails.amount > 0) {
      try {
        await Payment.create({
          user: user._id,
          amount: membershipDetails.amount,
          type: 'membership',
          status: 'completed',
          transactionId: membershipDetails.receiptNumber || `INIT_${Date.now()}`,
          paymentMode: membershipDetails.paymentMode || 'Cash',
          date: new Date()
        });
      } catch (paymentErr) {
        console.error("Failed to create initial payment record:", paymentErr);
        // We don't fail registration if payment log fails, but we should log it.
      }
    }

    if (user) {
      res.status(201).json({
        _id: user.id,
        memberId: user.memberId,
        name: user.name,
        email: user.email,
        role: user.role,
        photo: user.photo,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login User
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Explicitly select password because it's hidden in the model
    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user.id,
        memberId: user.memberId,
        name: user.name,
        email: user.email,
        role: user.role,
        photo: user.photo,
        goal: user.goal,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user data
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('trainerAssigned', 'name email');
  res.status(200).json(user);
};

// @desc    Login/Register with Google
// @route   POST /api/auth/google
const googleAuth = async (req, res) => {
  try {
    const { id_token } = req.body;
    if (!id_token) return res.status(400).json({ message: 'Missing id_token' });

    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken: id_token,
        audience: process.env.GOOGLE_CLIENT_ID
      });
    } catch (verifyErr) {
      return res.status(401).json({ message: 'Invalid Google id_token', error: verifyErr.message });
    }

    const payload = ticket.getPayload();
    const { email, name, sub: googleId, picture } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      // Create Google user; Model will still auto-assign memberId
      user = await User.create({
        name: name || 'Google User',
        email,
        password: Math.random().toString(36).slice(-10),
        role: 'member',
        googleId,
        photo: picture,
        dob: new Date(), // Defaults to satisfy schema
        age: 0,
        goal: 'General Fitness'
      });
    }

    res.json({
      _id: user._id,
      memberId: user.memberId,
      name: user.name,
      email: user.email,
      role: user.role,
      photo: user.photo,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: 'Google auth failed', error: err.message });
  }
};

// @desc    Forgot Password Simulation
// @route   POST /api/auth/forgot-password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "Email not found" });

    const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[SIMULATION] Reset Link: http://localhost:5173/reset-password/${user._id}/${resetToken}`);

    res.json({ message: "Reset link sent to console" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  googleAuth,
  forgotPassword,
};
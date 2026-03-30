const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Get all users (Admin only)
const getUsers = async (req, res) => {
  try {
    const role = req.query.role;
    const query = role ? { role } : {};
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc Get single user
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('trainerAssigned', 'name email');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Delete user
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      await user.deleteOne();
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update user profile (Name, Email, Photo, Password)
// @route   PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;

      if (req.body.photo) {
        user.photo = req.body.photo;
      }

      // FIX: Rely on the Model's pre-save hook for hashing
      // Manually hashing here AND using a pre-save hook can cause 
      // double-encryption or 'next is not a function' errors
      if (req.body.password) {
        user.password = req.body.password;
      }

      // save() triggers the pre-save hook in your User model
      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        photo: updatedUser.photo,
        // Optional: memberId if needed in frontend
        memberId: updatedUser.memberId
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    // Catch-all for model or database errors
    res.status(500).json({ message: error.message });
  }
};

// @desc    Temporary Fix for Member IDs
const fixMemberIds = async (req, res) => {
  try {
    const users = await User.find({ role: 'member', memberId: { $exists: false } });

    let updatedCount = 0;
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      // Handled by user.save() which triggers the pre-save ID logic
      await user.save();
      updatedCount++;
    }
    res.json({ message: `Success! Generated IDs for ${updatedCount} members.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// @desc    Update user (Admin)
// @route   PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      // Helper to safely update simple fields
      const updateIfPresent = (field) => {
        if (req.body[field] !== undefined) user[field] = req.body[field];
      };

      // 1. Top-Level String Fields
      // For required fields (Name, Email), if empty, keep existing.
      if (req.body.name && req.body.name !== '') user.name = req.body.name;
      if (req.body.email && req.body.email !== '') user.email = req.body.email;

      updateIfPresent('role');
      updateIfPresent('goal');
      updateIfPresent('phone');
      updateIfPresent('address');
      updateIfPresent('gender');
      updateIfPresent('lockerNumber');
      updateIfPresent('idProof');

      // Sanitizing ObjectId field (Trainer)
      if (req.body.trainerAssigned !== undefined) {
        user.trainerAssigned = req.body.trainerAssigned === '' ? undefined : req.body.trainerAssigned;
      }

      // 2. Top-Level Number/Date Fields
      // Age is REQUIRED. If empty, keep existing.
      if (req.body.age !== undefined && req.body.age !== '') {
        user.age = req.body.age;
      }

      // DOB is OPTIONAL. If empty, unset it (undefined).
      if (req.body.dob !== undefined) user.dob = req.body.dob === '' ? undefined : req.body.dob;

      // 3. Membership Details
      if (req.body.membershipDetails) {
        const newDetails = { ...req.body.membershipDetails };
        const oldDetails = user.membershipDetails || {};

        // Sanitize Strings to Numbers/Dates
        // Amount/Dates are OPTIONAL in schema, so unsetting is safe.
        if (newDetails.amount === '') newDetails.amount = undefined;
        if (newDetails.startDate === '') newDetails.startDate = undefined;
        if (newDetails.endDate === '') newDetails.endDate = undefined;

        // Log Payment if amount > 0 and new receipt
        const newAmount = Number(newDetails.amount);
        if (newAmount > 0 && newDetails.receiptNumber && newDetails.receiptNumber !== oldDetails.receiptNumber) {
          try {
            const Payment = require('../models/Payment');
            await Payment.create({
              user: user._id,
              amount: newAmount,
              type: 'membership',
              status: 'completed',
              transactionId: newDetails.receiptNumber,
              paymentMode: newDetails.paymentMode || 'Cash',
              date: new Date()
            });
          } catch (payErr) {
            console.error("Payment log failed:", payErr.message);
          }
        }

        // Merge with existing
        user.membershipDetails = {
          ...oldDetails._doc, // Access raw doc if subdocument
          ...newDetails
        };
      }

      // 4. Health Info
      if (req.body.healthInfo) {
        const h = { ...req.body.healthInfo };
        if (h.height === '') h.height = undefined;
        if (h.weight === '') h.weight = undefined;
        user.healthInfo = { ...user.healthInfo?._doc, ...h };
      }

      // 5. Emergency Contact
      if (req.body.emergencyContact) user.emergencyContact = req.body.emergencyContact;

      // 6. Training Preference
      if (req.body.trainingPreference) user.trainingPreference = req.body.trainingPreference;

      // 7. Agreements
      if (req.body.agreements) {
        const a = { ...req.body.agreements };
        if (a.date === '') a.date = undefined; // Sanitize Date
        user.agreements = { ...user.agreements?._doc, ...a };
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone // Return phone to confirm update
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error("Update User Error:", error); // Log server-side
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  deleteUser,
  updateUserProfile,
  updateUser, // Exported
  fixMemberIds
};
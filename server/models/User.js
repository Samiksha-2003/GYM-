const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Please add a name'], uppercase: true },
  email: { type: String, required: [true, 'Please add an email'], unique: true },
  password: { type: String, required: [true, 'Please add a password'], minlength: 6, select: false },
  memberId: { type: String, unique: true },
  role: { type: String, enum: ['member', 'trainer', 'admin'], default: 'member' },
  goal: { type: String, enum: ['Muscle Gain', 'Weight Loss', 'General Fitness', 'Body Recomposition'], default: 'General Fitness' },
  dob: { type: Date, required: false },
  age: { type: Number, required: [true, 'Please add age'] },

  // --- 1. PERSONAL DETAILS ---
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  phone: { type: String },
  address: { type: String },

  // --- 2. EMERGENCY CONTACT ---
  emergencyContact: {
    name: { type: String },
    relationship: { type: String },
    phone: { type: String }
  },

  // --- 3. HEALTH INFORMATION ---
  healthInfo: {
    height: { type: Number }, // in cm
    weight: { type: Number }, // in kg
    conditions: { type: String }, // BP, diabetes, etc.
    surgeries: { type: String },
    medications: { type: String },
    doctorClearance: { type: Boolean, default: false }
  },

  // --- 4. FITNESS GOALS (Updated to Array/String) ---
  // valid goals: 'Weight Loss', 'Weight Gain', 'General Fitness', 'Strength Training', 'Fat Loss'
  // keeping 'goal' as primary string for backward compatibility, adding 'detailedGoals'
  detailedGoals: [{ type: String }],

  // --- 5. MEMBERSHIP DETAILS ---
  membershipDetails: {
    plan: { type: String, enum: ['Monthly', 'Quarterly', 'Half Yearly', 'Yearly'] },
    startDate: { type: Date },
    endDate: { type: Date },
    amount: { type: Number },
    paymentMode: { type: String, enum: ['Cash', 'UPI', 'Card'] },
    receiptNumber: { type: String }
  },

  // --- 6. TRAINING PREFERENCE ---
  trainingPreference: {
    type: { type: String, enum: ['General', 'Personal Training'] },
    batchTiming: { type: String, enum: ['Morning', 'Evening'] }
  },

  // --- 7. AGREEMENTS ---
  agreements: {
    rulesAgreed: { type: Boolean, default: false },
    liabilityWaiver: { type: Boolean, default: false },
    memberSignature: { type: String }, // store name or base64
    authoritySignature: { type: String },
    date: { type: Date, default: Date.now }
  },

  // --- 8. EXTRAS ---
  lockerNumber: { type: String },
  idProof: { type: String }, // e.g., Aadhaar/PAN number
  trainerAssigned: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Reference to a Trainer

  // --- 9. TRAINER SPECIFIC DETAILS ---
  trainerDetails: {
    qualifications: {
      highestEducation: { type: String },
      certifications: [{ type: String }], // e.g., ACE, ISSA
      specializations: [{ type: String }], // Weight Loss, CrossFit
      validity: { type: Date }
    },
    experience: {
      totalYears: { type: Number },
      previousWorkplaces: { type: String },
      clientTypes: { type: String } // Beginners, Athletes
    },
    skills: [{ type: String }], // Diet Planning, CPR
    workPreferences: {
      type: { type: String, enum: ['Full-time', 'Part-time'] },
      timings: { type: String }, // Morning/Evening
      expectedSalary: { type: Number },
      perSessionCharge: { type: Number }
    },
    documents: {
      resume: { type: String }, // URL or Base64
      certificates: { type: String },
      bankDetails: { type: String }
    }
  },

  // --- LEGACY FIELDS (Kept for compatibility) ---
  height: { type: Number }, // duplicate of healthInfo.height, can be deprecated later
  weight: { type: Number }, // duplicate of healthInfo.weight
  bloodGroup: { type: String },
  photo: { type: String },

  createdAt: { type: Date, default: Date.now }
});

// --- UNIFIED ASYNC PRE-SAVE HOOK ---
UserSchema.pre('save', async function () {
  try {
    if (this.isModified('password')) {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    }

    if (!this.memberId) {
      const lastUser = await this.constructor.findOne({}, {}, { sort: { 'createdAt': -1 } });
      let lastIdNum = 1000;
      if (lastUser && lastUser.memberId) {
        const match = lastUser.memberId.match(/\d+/);
        lastIdNum = match ? parseInt(match[0]) : 1000;
      }
      this.memberId = `GP-${lastIdNum + 1}`;
    }
  } catch (error) {
    throw error;
  }
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
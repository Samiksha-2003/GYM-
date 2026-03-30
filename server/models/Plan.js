const mongoose = require('mongoose');

const planSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    duration: {
      type: Number, // Duration in days
      required: true,
    },
    features: {
      type: [String], // <--- THIS IS THE FIX. It must be [String], not String.
      required: false,
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Plan', planSchema);
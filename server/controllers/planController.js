// const Plan = require('../models/Plan');
// const User = require('../models/User');
// const Notification = require('../models/Notification');

// // @desc    Get all plans
// // @route   GET /api/plans
// // NAME MATCH: This must be 'getAllPlans' to match your route file
// const getAllPlans = async (req, res) => {
//   try {
//     const plans = await Plan.find();
//     res.json(plans);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Create a new plan
// const createPlan = async (req, res) => {
//   try {
//     const { name, price, duration, features } = req.body;
//     if (!name || !price || !duration) return res.status(400).json({ message: "Fill all fields" });

//     const plan = await Plan.create({ name, price, duration, features });

//     // Notify members
//     try {
//       const members = await User.find({ role: 'member' }).select('_id');
//       if (members.length > 0) {
//         const notifications = members.map(m => ({
//           user: m._id,
//           message: `New plan: ${plan.name}`,
//           type: 'info',
//           data: { planId: plan._id }
//         }));
//         await Notification.insertMany(notifications);
//       }
//     } catch (e) { console.error(e); }

//     res.status(201).json(plan);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Delete a plan
// const deletePlan = async (req, res) => {
//   try {
//     const plan = await Plan.findByIdAndDelete(req.params.id);
//     if (!plan) return res.status(404).json({ message: 'Plan not found' });
//     res.json({ message: 'Plan removed' });
//   } catch (error) {
//     res.status(500).json({ message: 'Server Error' });
//   }
// };

// // @desc    Reset Plans
// const resetPlans = async (req, res) => {
//   try {
//     await Plan.deleteMany({});
//     // ... (insert default plans logic here) ...
//     res.json({ message: "Plans reset" });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // IMPORTANT: Export getAllPlans
// module.exports = { 
//   getAllPlans, 
//   createPlan, 
//   deletePlan, 
//   resetPlans 
// };

const Plan = require('../models/Plan'); // Assuming you have a Plan model

// @desc    Get all plans
// @route   GET /api/plans
const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find({});
    res.json(plans);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Create a new plan
// @route   POST /api/plans
const createPlan = async (req, res) => {
  try {
    const { name, price, duration, features } = req.body;
    const newPlan = new Plan({
      name,
      price,
      duration,
      features
    });
    const savedPlan = await newPlan.save();
    res.status(201).json(savedPlan);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Update a plan
// @route   PUT /api/plans/:id
const updatePlan = async (req, res) => {
  try {
    const { name, price, duration, features } = req.body;
    const plan = await Plan.findById(req.params.id);

    if (plan) {
      plan.name = name || plan.name;
      plan.price = price || plan.price;
      plan.duration = duration || plan.duration;
      plan.features = features || plan.features;

      const updatedPlan = await plan.save();
      res.json(updatedPlan);
    } else {
      res.status(404).json({ message: 'Plan not found' });
    }
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// @desc    Delete a plan
// @route   DELETE /api/plans/:id
const deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findById(req.params.id);

    if (plan) {
      await plan.deleteOne();
      res.json({ message: 'Plan removed' });
    } else {
      res.status(404).json({ message: 'Plan not found' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllPlans,
  createPlan,
  updatePlan,
  deletePlan
};
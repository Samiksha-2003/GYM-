// const Class = require('../models/Class');
// const User = require('../models/User');
// const Notification = require('../models/Notification');

// // @desc    Get all classes
// const getClasses = async (req, res) => {
//   try {
//     const classes = await Class.find()
//       .sort({ startTime: 1 })
//       .populate('trainer', 'name email photo specialization');
//     res.json(classes);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Add a new class & Notify Users
// const addClass = async (req, res) => {
//   try {
//     const { className, capacity, startTime, endTime, trainer } = req.body;

//     if (!className || !startTime || !endTime) {
//       return res.status(400).json({ message: 'className, startTime and endTime are required' });
//     }

//     // Auto-assign trainer logic
//     let assignedTrainer = trainer;
//     if (!assignedTrainer && req.user && req.user.role.toLowerCase() === 'trainer') {
//       assignedTrainer = req.user._id;
//     }

//     // 1. Create Class
//     const newClass = await Class.create({
//       className,
//       capacity: capacity || 20,
//       startTime,
//       endTime,
//       trainer: assignedTrainer || undefined
//     });

//     console.log(`📅 Class Created: ${className}`);

//     // 2. Notify Members & Trainers (Broad Search)
//     try {
//       // Find anyone with "member" OR "trainer" in their role (case-insensitive)
//       const recipients = await User.find({ 
//         role: { $in: [/member/i, /trainer/i] } 
//       }).select('_id');
      
//       console.log(`🔍 Found ${recipients.length} users to notify.`);

//       if (recipients.length > 0) {
//         const notifications = recipients.map(user => ({
//           user: user._id,
//           message: `📅 New Class: ${newClass.className} on ${new Date(newClass.startTime).toLocaleDateString()}`,
//           type: 'class',
//           data: { classId: newClass._id }
//         }));
        
//         await Notification.insertMany(notifications);
//         console.log("🔔 Notifications sent to members/trainers.");
//       }
//     } catch (noteErr) {
//       console.error('Failed to create class notifications:', noteErr.message);
//     }

//     res.status(201).json(newClass);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // ... (Keep your existing deleteClass, enrollClass, assignTrainer functions as they were) ...
// // (If you need the full code for those again, let me know, but the above is the critical fix)

// const deleteClass = async (req, res) => {
//     try {
//       const classItem = await Class.findById(req.params.id);
//       if (!classItem) return res.status(404).json({ message: 'Class not found' });
//       await classItem.deleteOne();
//       res.json({ message: 'Class removed' });
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
// };

// const enrollClass = async (req, res) => {
//     try {
//       const classItem = await Class.findById(req.params.id);
//       if (!classItem) return res.status(404).json({ message: 'Class not found' });
//       if (classItem.enrolledMembers.includes(req.user._id)) return res.status(400).json({ message: 'Already enrolled' });
      
//       classItem.enrolledMembers.push(req.user._id);
//       await classItem.save();

//       // Notify User
//       await Notification.create({
//           user: req.user._id,
//           message: `✅ You enrolled in ${classItem.className}`,
//           type: 'action'
//       });

//       res.json({ message: 'Enrolled successfully', class: classItem });
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
// };

// const assignTrainer = async (req, res) => {
//     try {
//       const { trainer } = req.body;
//       const classItem = await Class.findById(req.params.id);
//       if (!classItem) return res.status(404).json({ message: 'Class not found' });

//       classItem.trainer = trainer;
//       await classItem.save();
      
//       // Notify Trainer
//       await Notification.create({
//           user: trainer,
//           message: `👋 You were assigned to ${classItem.className}`,
//           type: 'info'
//       });

//       res.json(classItem);
//     } catch (error) {
//       res.status(500).json({ message: error.message });
//     }
// };

// const getEnrolledMembers = async (req, res) => {
//     try {
//         const classItem = await Class.findById(req.params.id).populate('enrolledMembers', 'name email memberId photo');
//         res.json(classItem ? classItem.enrolledMembers : []);
//     } catch (error) {
//         res.status(500).json({ message: error.message });
//     }
// };

// module.exports = { getClasses, addClass, deleteClass, enrollClass, assignTrainer, getEnrolledMembers };
const Class = require('../models/Class');

// @desc    Schedule a new class (Admin only)
const createClass = async (req, res) => {
  try {
    const { className, trainer, startTime, duration, capacity } = req.body;
    const start = new Date(startTime);
    const mins = Number(duration) || 60;
    const end = new Date(start.getTime() + mins * 60000);

    const newClass = await Class.create({
      className,
      trainer,
      startTime: start,
      duration: mins,
      endTime: end, // Automatically calculated
      capacity: Number(capacity) || 20,
      enrolledMembers: [] 
    });
    res.status(201).json(newClass);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all classes with seat data
const getClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('trainer', 'name')
      .populate('enrolledMembers', 'name')
      .sort({ startTime: 1 });
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Book a class (Member only)
const bookClass = async (req, res) => {
  try {
    const session = await Class.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Class not found" });

    if (session.enrolledMembers.includes(req.user._id)) {
      return res.status(400).json({ message: "Already booked" });
    }

    if (session.enrolledMembers.length >= session.capacity) {
      return res.status(400).json({ message: "Class is full" });
    }

    session.enrolledMembers.push(req.user._id);
    await session.save();
    res.json({ message: "Booked successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { 
  createClass, getClasses, bookClass,
  deleteClass: async (req, res) => { await Class.findByIdAndDelete(req.params.id); res.json({ message: 'Removed' }); },
  updateClass: async (req, res) => { res.json(await Class.findByIdAndUpdate(req.params.id, req.body, { new: true })); }
};
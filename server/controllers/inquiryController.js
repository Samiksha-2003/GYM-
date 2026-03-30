const Inquiry = require('../models/Inquiry');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Submit a new inquiry (Handles both Public Leads & Ask-Trainer Queries)
const createInquiry = async (req, res) => {
  try {
    // 1. Check if this is an INTERNAL "Ask Trainer" query
    if (req.body.trainerId && req.body.memberId) {
       const { memberId, memberName, trainerId, message } = req.body;
       
       if (!message) return res.status(400).json({ message: "Message is required" });

       const newQuery = await Inquiry.create({
           type: 'Internal_Query', 
           name: memberName,       
           message: message,       
           memberId,               
           trainerId,
           status: 'pending'
       });

       // Create Notification for Trainer
       await Notification.create({
           user: trainerId,
           message: `📩 New Query from ${memberName}`,
           type: 'query',
           read: false
       });

       console.log(`✅ Message saved: ${memberName} -> Trainer ${trainerId}`);
       return res.status(201).json(newQuery);
    }

    // 2. Otherwise, treat as PUBLIC Lead (Landing Page)
    const { name, phone, goal } = req.body;
    if (!name || !phone || !goal) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    const inquiry = await Inquiry.create({ name, phone, goal, type: 'Public_Lead' });
    
    // Notify Admins
    const admins = await User.find({ role: 'admin' });
    if (admins.length > 0) {
        const notifications = admins.map(admin => ({
            user: admin._id,
            message: `📢 New Lead: ${name}`,
            type: 'lead',
            read: false
        }));
        await Notification.insertMany(notifications);
    }

    return res.status(201).json(inquiry);

  } catch (error) {
    console.error("Inquiry Error:", error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get inquiries for a specific trainer (Trainer Dashboard)
const getTrainerInquiries = async (req, res) => {
    try {
        const { trainerId } = req.params;
        const messages = await Inquiry.find({ trainerId }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get specific chat history between Member and Trainer
// ⚠️ THIS WAS MISSING IN YOUR CODE ⚠️
const getChatHistory = async (req, res) => {
    try {
        const { memberId, trainerId } = req.params;
        
        // Find messages matching BOTH member and trainer
        const messages = await Inquiry.find({
            memberId: memberId,
            trainerId: trainerId
        }).sort({ createdAt: 1 }); 

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all inquiries (Admin)
const getInquiries = async (req, res) => {
    try {
        const inquiries = await Inquiry.find().sort({ createdAt: -1 });
        res.json(inquiries);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete inquiry
const deleteInquiry = async (req, res) => {
    try {
        await Inquiry.findByIdAndDelete(req.params.id);
        res.json({ message: 'Removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Export ALL functions
module.exports = { 
    createInquiry, 
    getInquiries, 
    deleteInquiry,
    getTrainerInquiries,
    getChatHistory // <--- ENSURE THIS IS INCLUDED
};
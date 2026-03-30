const Payment = require('../models/Payment');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const Inquiry = require('../models/Inquiry'); 

// @desc    Get Stats
const getReportStats = async (req, res) => {
  try {
    // 1. Total Revenue
    const revenueAgg = await Payment.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]);
    const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

    // 2. Monthly Attendance
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const monthlyAttendance = await Attendance.countDocuments({ date: { $gte: startOfMonth } });

    // 3. Total Members
    const totalMembers = await User.countDocuments({ role: 'member' });

    // 4. Total Inquiries (Leads)
    const totalLeads = await Inquiry.countDocuments(); 

    res.json({
      totalRevenue,
      monthlyAttendance,
      totalMembers,
      totalLeads
    });

  } catch (error) {
    console.error("Report Stats Error:", error);
    res.status(500).json({ message: 'Server Error: ' + error.message });
  }
};

module.exports = { getReportStats };
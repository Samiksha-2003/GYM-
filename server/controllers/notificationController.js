const Notification = require('../models/Notification');

// @desc    Get user notifications
// @route   GET /api/notifications
const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching notifications" });
  }
};

// @desc    Mark all as read
// @route   PUT /api/notifications/read
const markAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get Admin notifications (Alerts)
// @route   GET /api/notifications/admin
const getAdminNotifications = async (req, res) => {
  try {
    // Assuming Admin is also a user, but we might want to filter by type 'alert'
    // Or if the scheduler creates notifications for a specific admin user ID
    const notifications = await Notification.find({ user: req.user._id, type: 'alert' })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching admin notifications" });
  }
};

module.exports = { getMyNotifications, markAsRead, getAdminNotifications };
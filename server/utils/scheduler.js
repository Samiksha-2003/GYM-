const cron = require('node-cron');
const User = require('../models/User');
const Notification = require('../models/Notification');

const runScheduler = () => {
    console.log('⏰ Scheduler Initialized: Running daily checks...');

    // Run every day at midnight (00:00)
    cron.schedule('0 0 * * *', async () => {
        console.log('🔄 Running Daily Subscription Checks...');

        try {
            const today = new Date();
            const fiveDaysFromNow = new Date();
            fiveDaysFromNow.setDate(today.getDate() + 5);

            const fifteenDaysAgo = new Date();
            fifteenDaysAgo.setDate(today.getDate() - 15);

            // 1. EXPIRY WARNING (> 15 days overdue)
            // Find users with active status but endDate was > 15 days ago
            const overdueUsers = await User.find({
                'membershipDetails.status': 'Active',
                'membershipDetails.endDate': { $lt: fifteenDaysAgo }
            });

            for (const user of overdueUsers) {
                // Create Notification
                await Notification.create({
                    user: user._id,
                    message: `⚠️ Urgent: Your subscription expired over 15 days ago on ${new Date(user.membershipDetails.endDate).toLocaleDateString()}. Please renew immediately to avoid account suspension.`,
                    type: 'warning'
                });
                console.log(`⚠️ Alert sent to ${user.name} (Overdue > 15 days)`);
            }

            // 2. EXPIRY REMINDER (<= 5 days left)
            // Find users with active status and endDate is within next 5 days
            const expiringSoonUsers = await User.find({
                'membershipDetails.status': 'Active',
                'membershipDetails.endDate': { $gte: today, $lte: fiveDaysFromNow }
            });

            for (const user of expiringSoonUsers) {
                const daysLeft = Math.ceil((new Date(user.membershipDetails.endDate) - today) / (1000 * 60 * 60 * 24));
                await Notification.create({
                    user: user._id,
                    message: `⏳ Reminder: Your subscription expires in ${daysLeft} days. Renew now to keep your streak!`,
                    type: 'info'
                });
                console.log(`ℹ️ Reminder sent to ${user.name} (${daysLeft} days left)`);
            }

            // 3. NEW USER NO PLAN ALERT (Admin)
            // Find users created > 24 hours ago who verify 'Active' plan is missing
            const oneDayAgo = new Date();
            oneDayAgo.setDate(today.getDate() - 1);

            const newUsersNoPlan = await User.find({
                createdAt: { $lt: oneDayAgo },
                role: 'member',
                $or: [
                    { 'membershipDetails.plan': { $exists: false } },
                    { 'membershipDetails.plan': null },
                    { 'membershipDetails.status': { $ne: 'Active' } }
                ]
            });

            // Need to find Admin to send notification TO
            const admins = await User.find({ role: 'admin' });

            for (const user of newUsersNoPlan) {
                // Avoid spamming admin every day? (Ideally check if notification already exists for today)
                for (const admin of admins) {
                    await Notification.create({
                        user: admin._id, // Notification for Admin
                        message: `📢 New Member Alert: ${user.name} (Joined: ${new Date(user.createdAt).toLocaleDateString()}) has not purchased a plan yet.`,
                        type: 'alert'
                    });
                }
            }
            if (newUsersNoPlan.length > 0) console.log(`📢 Sent ${newUsersNoPlan.length} "No Plan" alerts to Admins.`);


        } catch (err) {
            console.error('❌ Scheduler Error:', err);
        }
    });
};

module.exports = runScheduler;

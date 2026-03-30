const express = require('express');
const router = express.Router();
const {
    getUsers,
    getUserById,
    deleteUser,
    updateUserProfile,
    updateUser,
    fixMemberIds
} = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public or Protected Routes
router.put('/profile', protect, updateUserProfile);
router.post('/fix-ids', fixMemberIds); // Temporary fix route

// Admin Routes
router.route('/')
    .get(protect, adminOnly, getUsers);

router.route('/:id')
    .get(protect, getUserById)
    .put(protect, adminOnly, updateUser)
    .delete(protect, adminOnly, deleteUser);

// Legacy/Helper Routes (Keep if frontend uses them specifically)
// If /api/users/members is used by frontend
router.get('/members', async (req, res) => {
    // Import User model locally if needed for legacy inline route, 
    // or better, create a controller function. 
    // For now, let's just use the query param ?role=member on GET /
    // But to avoid breaking changes, I'll map it to getUsers with a query override if possible,
    // or just leave it as a special optimized route.
    // Let's implement it properly using the controller filter.
    req.query.role = 'member';
    getUsers(req, res);
});

module.exports = router;
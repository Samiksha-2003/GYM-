const express = require('express');
const router = express.Router();
const { 
    createInquiry, 
    getInquiries, 
    deleteInquiry, 
    getTrainerInquiries, 
    getChatHistory // <--- Importing it here requires it to be exported in controller
} = require('../controllers/inquiryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', createInquiry);
router.get('/', protect, adminOnly, getInquiries);
router.delete('/:id', protect, adminOnly, deleteInquiry);

// Chat Routes
router.get('/trainer/:trainerId', getTrainerInquiries);
router.get('/history/:memberId/:trainerId', getChatHistory);

module.exports = router;
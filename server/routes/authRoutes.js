const mongoose = require('mongoose'); //
const express = require('express');
const router = express.Router();

// 1. IMPORT THE MIDDLEWARE YOU JUST CREATED
const { protect } = require('../middleware/authMiddleware'); 

const { 
  registerUser, 
  loginUser, 
  googleAuth, 
  forgotPassword, 
  getMe 
} = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/google', googleAuth);
router.post('/forgot-password', forgotPassword);

// 2. ADD 'protect' HERE. This prevents the "500 Error".
router.get('/me', protect, getMe); 

module.exports = router;


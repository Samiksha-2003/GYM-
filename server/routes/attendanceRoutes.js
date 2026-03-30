const express = require('express');
const router = express.Router();

// INSTEAD OF JUST MONGOOSE, IMPORT YOUR MODEL
const User = require('../models/User'); 
const Attendance = require('../models/Attendance');

// If you need to check if an ID is valid, then you need Mongoose:
const mongoose = require('mongoose'); 

router.post('/register', async (req, res) => {
    // If you use 'mongoose' here, you MUST have the require at the top
    if (!mongoose.Types.ObjectId.isValid(req.body.userId)) {
        return res.status(400).send('Invalid ID');
    }
});

module.exports = router;
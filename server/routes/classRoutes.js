// const express = require('express');
// const router = express.Router();
// const { 
//   getClasses, 
//   addClass,      // <--- Make sure this matches the controller (NOT createClass)
//   deleteClass, 
//   enrollClass, 
//   assignTrainer, 
//   getEnrolledMembers 
// } = require('../controllers/classController');

// // Get all classes
// router.get('/', getClasses);

// // Add a new class
// router.post('/', addClass); // <--- This was likely the cause of the crash

// // Delete a class
// router.delete('/:id', deleteClass);

// // Enroll in a class
// router.post('/:id/enroll', enrollClass);

// // Assign a trainer
// router.put('/:id/assign-trainer', assignTrainer);

// // Get enrolled members
// router.get('/:id/enrolled', getEnrolledMembers);

// module.exports = router;
const express = require('express');
const router = express.Router();
const { getClasses, createClass, deleteClass, updateClass, bookClass } = require('../controllers/classController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getClasses);
router.post('/', protect, adminOnly, createClass);
router.put('/:id', protect, adminOnly, updateClass);
router.delete('/:id', protect, adminOnly, deleteClass);

// ADD THIS: Route for members to book
router.post('/:id/book', protect, bookClass);

module.exports = router;
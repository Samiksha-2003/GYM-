const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getEquipment, addEquipment, deleteEquipment } = require('../controllers/equipmentController');

// All routes are protected
router.get('/', protect, getEquipment);
router.post('/', protect, addEquipment);
router.delete('/:id', protect, deleteEquipment);

module.exports = router;
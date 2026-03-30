const Equipment = require('../models/Equipment');

// @desc    Get all equipment
// @route   GET /api/equipment
const getEquipment = async (req, res) => {
  try {
    const items = await Equipment.find().sort({ createdAt: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new equipment
// @route   POST /api/equipment
const addEquipment = async (req, res) => {
  try {
    const { name, status, lastMaintained } = req.body;
    if (!name) return res.status(400).json({ message: 'Please add a name' });

    const item = await Equipment.create({
      name,
      status: status || 'Operational',
      lastMaintained: lastMaintained || Date.now()
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete equipment
// @route   DELETE /api/equipment/:id
const deleteEquipment = async (req, res) => {
  try {
    const item = await Equipment.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    await item.deleteOne();
    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getEquipment, addEquipment, deleteEquipment };
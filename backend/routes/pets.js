const express = require('express');
const router = express.Router();
const Pet = require('../models/Pet');
const { protect } = require('../middleware/auth');

// Get all pets for logged in user
router.get('/', protect, async (req, res) => {
  try {
    const pets = await Pet.find({ userId: req.user.id });
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add pet
router.post('/', protect, async (req, res) => {
  try {
    const { name, age, type, breed } = req.body;
    if (age > 20) return res.status(400).json({ message: 'Pet age seems too high. Please verify.' });
    const pet = await Pet.create({ userId: req.user.id, name, age, type, breed });
    res.status(201).json(pet);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete pet
router.delete('/:id', protect, async (req, res) => {
  try {
    await Pet.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Pet removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

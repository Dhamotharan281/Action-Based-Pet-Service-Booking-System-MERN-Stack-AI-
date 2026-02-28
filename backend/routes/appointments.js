const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/auth');

// Get user appointments
router.get('/', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user.id })
      .populate('petId', 'name type age')
      .populate('doctorId', 'name specialization')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Book appointment
router.post('/', protect, async (req, res) => {
  try {
    const { petId, date, priority } = req.body;
    const appointment = await Appointment.create({
      userId: req.user.id,
      petId,
      date,
      priority: priority || 'NORMAL',
      status: 'PENDING'
    });
    const populated = await Appointment.findById(appointment._id)
      .populate('petId', 'name type age');

    // Emit to all connected clients (doctors/admin)
    const io = req.app.get('io');
    io.emit('new_appointment', populated);

    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

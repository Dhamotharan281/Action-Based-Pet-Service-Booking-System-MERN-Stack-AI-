const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const { protect, doctorOnly } = require('../middleware/auth');

// Get all pending appointments
router.get('/appointments', protect, doctorOnly, async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('userId', 'name email')
      .populate('petId', 'name type age breed')
      .sort({ priority: -1, createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update appointment status
router.put('/appointments/:id', protect, doctorOnly, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, notes, doctorId: req.user.id },
      { new: true }
    ).populate('userId', 'name email').populate('petId', 'name type age');

    // Notify the specific user via socket
    const io = req.app.get('io');
    io.to(appointment.userId._id.toString()).emit('appointment_updated', appointment);
    io.emit('appointment_status_change', appointment);

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

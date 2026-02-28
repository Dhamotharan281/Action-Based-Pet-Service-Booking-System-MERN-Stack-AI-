const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Pet = require('../models/Pet');
const Appointment = require('../models/Appointment');
const { protect, adminOnly } = require('../middleware/auth');

// Get admin stats
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalPets = await Pet.countDocuments();
    const totalBookings = await Appointment.countDocuments();
    const emergencyCases = await Appointment.countDocuments({ priority: 'EMERGENCY' });
    const pendingCases = await Appointment.countDocuments({ status: 'PENDING' });
    const approvedCases = await Appointment.countDocuments({ status: 'APPROVED' });
    const rejectedCases = await Appointment.countDocuments({ status: 'REJECTED' });

    res.json({ totalUsers, totalDoctors, totalPets, totalBookings, emergencyCases, pendingCases, approvedCases, rejectedCases });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all appointments
router.get('/appointments', protect, adminOnly, async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('userId', 'name email')
      .populate('petId', 'name type age')
      .populate('doctorId', 'name')
      .sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Doctor performance
router.get('/doctor-stats', protect, adminOnly, async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' }).select('-password');
    const stats = await Promise.all(doctors.map(async (doc) => {
      const total = await Appointment.countDocuments({ doctorId: doc._id });
      const approved = await Appointment.countDocuments({ doctorId: doc._id, status: 'APPROVED' });
      const rejected = await Appointment.countDocuments({ doctorId: doc._id, status: 'REJECTED' });
      return { doctor: doc.name, specialization: doc.specialization, total, approved, rejected };
    }));
    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

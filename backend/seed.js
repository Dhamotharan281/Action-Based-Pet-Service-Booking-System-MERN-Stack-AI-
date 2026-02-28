const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/pet_healthcare');
  
  // Clear existing
  await User.deleteMany({ email: { $in: ['admin@pawsign.com', 'doctor@pawsign.com', 'user@pawsign.com'] } });
  
  await User.create([
    { name: 'Admin', email: 'admin@pawsign.com', password: 'admin123', role: 'admin' },
    { name: 'Dr. Smith', email: 'doctor@pawsign.com', password: 'doctor123', role: 'doctor', specialization: 'Small Animals' },
    { name: 'John User', email: 'user@pawsign.com', password: 'user123', role: 'user' }
  ]);
  
  console.log('✅ Demo users seeded!');
  console.log('   admin@pawsign.com / admin123');
  console.log('   doctor@pawsign.com / doctor123');
  console.log('   user@pawsign.com / user123');
  process.exit(0);
}

seed().catch(console.error);

const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const Bike = require('../models/Bike');
const User = require('../models/User');
const bikeData = require('./bikeData');

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('[SEED] Clearing existing motorcycles...');
    await Bike.deleteMany({});

    console.log(`[SEED] Inserting ${bikeData.length} motorcycles into MongoDB...`);
    const insertedBikes = await Bike.insertMany(bikeData);
    console.log(`[SEED] Successfully seeded ${insertedBikes.length} motorcycles.`);

    // Create default demo accounts if they do not already exist
    const adminEmail = 'admin@bikeworld.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Bike World Admin',
        email: adminEmail,
        password: 'Admin@123',
        role: 'admin'
      });
      console.log('[SEED] Created Admin user -> admin@bikeworld.com / Admin@123');
    } else {
      console.log('[SEED] Admin user already exists -> admin@bikeworld.com');
    }

    const riderEmail = 'rider@bikeworld.com';
    const existingRider = await User.findOne({ email: riderEmail });
    if (!existingRider) {
      await User.create({
        name: 'Demo Rider',
        email: riderEmail,
        password: 'Rider@123',
        role: 'user'
      });
      console.log('[SEED] Created Demo Rider -> rider@bikeworld.com / Rider@123');
    } else {
      console.log('[SEED] Demo Rider already exists -> rider@bikeworld.com');
    }

    console.log('\n[SEED] Database seeding complete!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[SEED ERROR]', error.message);
    process.exit(1);
  }
};

seedDatabase();

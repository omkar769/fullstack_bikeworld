const mongoose = require('mongoose');

/**
 * Connect Express server to MongoDB Atlas using Mongoose.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<cluster-url>')) {
    console.error('\n[DB ERROR] MONGO_URI is not configured yet in backend/.env');
    console.error('Please replace <username>, <password>, and <cluster-url> with your MongoDB Atlas credentials.');
    console.error('See README.md for step-by-step MongoDB Atlas setup instructions.\n');
    throw new Error('MongoDB Atlas URI is not configured in backend/.env');
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000
    });
    console.log(`[DB] MongoDB Atlas connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error(`[DB ERROR] Failed to connect to MongoDB Atlas: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;

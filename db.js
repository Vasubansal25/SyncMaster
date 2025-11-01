const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// MongoDB connection function
const connectDB = async () => {
  try {
    const dbURI = process.env.MONGO_URI; // Make sure you have this in your .env file
    await mongoose.connect(dbURI); // Mongoose will handle the rest of the settings
    console.log('MongoDB connected...');
  } catch (err) {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1); // Exit the process if connection fails
  }
};

module.exports = connectDB;

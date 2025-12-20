// Database connection configuration
const mongoose = require('mongoose');

// Connect to MongoDB database using connection string from environment variables
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(error);
    process.exit(1); // Exit application if database connection fails
  }
};

module.exports = connectDB;
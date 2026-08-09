const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/reconhub';
    await mongoose.connect(connUri);
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    // Graceful startup: print message but do not exit
    console.log('Continuing server startup. MongoDB connection offline.');
  }
};

module.exports = connectDB;

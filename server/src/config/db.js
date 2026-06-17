const mongoose = require('mongoose');
const config = require('./index');

const connectDB = async () => {
  let uri = config.mongoUri;

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);

    try {
      console.log('Starting embedded MongoDB...');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`Embedded MongoDB connected: ${conn.connection.host}`);
      global.__EMBEDDED_MONGOD__ = mongod;
      return conn;
    } catch (memError) {
      console.error('Embedded MongoDB also failed:', memError.message);
      process.exit(1);
    }
  }
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose connection established');
});

mongoose.connection.on('disconnected', () => {
  console.warn('Mongoose connection disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error(`Mongoose connection error: ${err.message}`);
});

process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed due to app termination');
  process.exit(0);
});

module.exports = connectDB;

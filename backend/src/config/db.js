const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;

  if (uri && uri.trim().length > 0) {
    try {
      console.log('Connecting to MongoDB Atlas at provided URI...');
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000
      });
      console.log(`Connected to MongoDB Atlas: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.error('Failed to connect to configured MONGODB_URI:', err.message);
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }
      console.warn('Falling back to local in-memory MongoDB instance for development/testing...');
    }
  }

  // Fallback to MongoMemoryServer for development or automated testing
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    if (!memoryServer) {
      memoryServer = await MongoMemoryServer.create();
    }
    const memoryUri = memoryServer.getUri();
    console.log(`Connected to local in-memory MongoDB: ${memoryUri}`);
    return await mongoose.connect(memoryUri);
  } catch (memErr) {
    console.error('Could not initialize MongoDB connection:', memErr.message);
    throw memErr;
  }
}

async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };

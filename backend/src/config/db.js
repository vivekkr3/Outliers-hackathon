const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;

  // 1. If MONGODB_URI is provided in .env (e.g. MongoDB Atlas), attempt connection
  if (uri && uri.trim().length > 0) {
    try {
      const sanitizedUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
      console.log(`Connecting to MongoDB at: ${sanitizedUri}...`);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
      });
      console.log(`Connected to MongoDB Atlas: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn('Failed to connect to configured MONGODB_URI:', err.message);
      if (process.env.NODE_ENV === 'production') {
        throw err;
      }
    }
  }

  // 2. Try default local MongoDB if running locally
  try {
    const localUri = 'mongodb://127.0.0.1:27017/onboardiq';
    const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 1500 });
    console.log(`Connected to local MongoDB daemon: ${localUri}`);
    return conn;
  } catch {
    // Local MongoDB daemon not running, proceed to fallback check
  }

  // 3. Optional in-memory server if package is present
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    if (!memoryServer) {
      memoryServer = await MongoMemoryServer.create();
    }
    const memoryUri = memoryServer.getUri();
    console.log(`Connected to local in-memory MongoDB: ${memoryUri}`);
    return await mongoose.connect(memoryUri);
  } catch {
    // Expected when mongodb-memory-server is not installed
  }

  // 4. Safe notification instead of process crash
  console.warn('------------------------------------------------------------------------');
  console.warn('[OnboardIQ] NOTICE: MongoDB is not connected yet.');
  console.warn('To connect your cloud database, set MONGODB_URI in backend/.env:');
  console.warn('Example: MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/onboardiq');
  console.warn('The API server is running on port 5000 (Health, AI guidance, & validation ready).');
  console.warn('------------------------------------------------------------------------');
  return null;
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

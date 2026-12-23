const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/imovies';

  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return { mode: 'mongodb', uri: mongoUri };
  } catch (err) {
    const allowMemory = String(process.env.ALLOW_MEMORY_DB || '').toLowerCase() === 'true';

    if (!allowMemory) {
      console.error(`Failed to connect to MongoDB at ${mongoUri}: ${err.message}`);
      console.error('Ensure MongoDB is running, or configure MONGODB_URI in server/.env.');
      console.error('Tip: For a local demo without MongoDB installed, install mongodb-memory-server in server/ and set ALLOW_MEMORY_DB=true.');
      throw err;
    }

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      const memUri = memoryServer.getUri();
      await mongoose.connect(memUri);
      console.warn('MongoDB unavailable — connected to temporary in-memory MongoDB instance.');
      return { mode: 'memory', uri: memUri };
    } catch (memErr) {
      console.error('In-memory MongoDB fallback failed:', memErr.message);
      throw err;
    }
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };

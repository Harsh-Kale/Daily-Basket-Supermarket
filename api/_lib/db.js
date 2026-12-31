import mongoose from 'mongoose';

const globalCache = globalThis.__dailybasketDb || {
  conn: null,
  promise: null,
  memoryServer: null,
};
globalThis.__dailybasketDb = globalCache;

/**
 * Connect to MongoDB using Mongoose with connection pooling across serverless invocations.
 * Falls back to mongodb-memory-server in non-production when MONGODB_URI is not configured.
 */
export async function connectDB() {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    globalCache.promise = (async () => {
      let uri = process.env.MONGODB_URI?.trim();

      if (!uri) {
        if (process.env.NODE_ENV === 'production') {
          throw new Error('MONGODB_URI environment variable is required in production.');
        }
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        if (!globalCache.memoryServer) {
          globalCache.memoryServer = await MongoMemoryServer.create();
        }
        uri = globalCache.memoryServer.getUri();
      }

      const conn = await mongoose.connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
      });
      return conn;
    })();
  }

  try {
    globalCache.conn = await globalCache.promise;
  } catch (err) {
    globalCache.promise = null;
    throw err;
  }

  return globalCache.conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (globalCache.memoryServer) {
    await globalCache.memoryServer.stop();
    globalCache.memoryServer = null;
  }
  globalCache.conn = null;
  globalCache.promise = null;
}

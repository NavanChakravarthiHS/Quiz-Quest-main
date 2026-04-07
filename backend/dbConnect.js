const mongoose = require('mongoose');
const { getMongoConnectionOptions } = require('./mongoConnectionOptions');

let cachedPromise = global._mongoosePromise;

const getMongoUri = () => {
  const uri = typeof process.env.MONGODB_URI === 'string' ? process.env.MONGODB_URI.trim() : '';
  if (!uri) throw new Error('MONGODB_URI environment variable is not set');
  return uri;
};

const connectToDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    const opts = getMongoConnectionOptions();
    cachedPromise = mongoose
      .connect(getMongoUri(), opts)
      .then(() => mongoose.connection)
      .catch((err) => {
        cachedPromise = null;
        global._mongoosePromise = null;
        throw err;
      });
    global._mongoosePromise = cachedPromise;
  }

  const conn = await cachedPromise;
  global._mongooseConnection = conn;
  return conn;
};

/** Must run before API routes so Mongoose is connected before route handlers run. */
function connectDbMiddleware() {
  return async (req, res, next) => {
    try {
      await connectToDatabase();
      return next();
    } catch (err) {
      console.error('MongoDB connection error:', err);
      return res
        .status(500)
        .json({ success: false, message: 'Database connection failed' });
    }
  };
}

module.exports = { connectToDatabase, connectDbMiddleware };

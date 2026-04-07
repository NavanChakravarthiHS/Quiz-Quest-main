/**
 * Shared Mongoose client options for MongoDB Atlas (local dev + Vercel serverless).
 * Tuning notes:
 * - Longer serverSelectionTimeout on Vercel helps cold starts talking to Atlas SRV.
 * - family: 4 (IPv4) avoids occasional DNS resolution issues between Vercel and Atlas.
 */
function getMongoConnectionOptions() {
  const opts = {
    serverSelectionTimeoutMS: process.env.VERCEL ? 20000 : 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: Math.min(
      Math.max(parseInt(process.env.MONGODB_MAX_POOL || '10', 10) || 10, 1),
      50
    ),
  };
  if (process.env.VERCEL) {
    opts.family = 4;
  }
  return opts;
}

module.exports = { getMongoConnectionOptions };

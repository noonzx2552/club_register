import mongoose from "mongoose";

function getMongoUri() {
  const uri = process.env.MONGODB_URI;
  if (process.env.NODE_ENV === "production" && !uri) {
    throw new Error("MONGODB_URI must be configured in production");
  }
  return uri || "mongodb://localhost:27017/club_fair";
}

declare global {
  var mongooseCache:
    | { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }
    | undefined;
}
const cache =
  global.mongooseCache ||
  (global.mongooseCache = { conn: null, promise: null });
export async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) {
    cache.promise = mongoose
      .connect(getMongoUri(), {
        // Each application instance keeps a bounded pool. Tune MONGODB_MAX_POOL_SIZE
        // with the MongoDB tier and number of app instances in production.
        maxPoolSize: Number(process.env.MONGODB_MAX_POOL_SIZE) || 50,
        minPoolSize: Number(process.env.MONGODB_MIN_POOL_SIZE) || 5,
        maxConnecting: Number(process.env.MONGODB_MAX_CONNECTING) || 5,
        serverSelectionTimeoutMS: 5000,
      })
      .catch((error: unknown) => {
        cache.promise = null;
        throw error;
      });
  }
  cache.conn = await cache.promise;
  return cache.conn;
}

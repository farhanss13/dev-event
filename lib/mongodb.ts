import mongoose, { ConnectOptions, Mongoose } from "mongoose";

const mongoDbUri = process.env.MONGODB_URI;

if (!mongoDbUri) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local.");
}

const MONGODB_URI: string = mongoDbUri;

type MongooseConnectionCache = {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

declare global {
  var mongooseCache: MongooseConnectionCache | undefined;
}

// Keep the cache on the global object so hot reloading in development
// does not create a new connection on every file change.
const globalWithMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseConnectionCache;
};

const cached: MongooseConnectionCache = globalWithMongoose.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalWithMongoose.mongooseCache) {
  globalWithMongoose.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<Mongoose> {
  // Reuse an existing connection when available.
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const options: ConnectOptions = {
      bufferCommands: false,
    };

    // Start a single in-flight connection attempt and share it.
    cached.promise = mongoose.connect(MONGODB_URI, options);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset the promise so future attempts can retry.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}


import mongoose from 'mongoose'

type MongooseConn = Awaited<ReturnType<typeof mongoose.connect>>

declare global {
  var mongoose: { conn: MongooseConn | null; promise: Promise<MongooseConn> | null } | undefined
}

const MONGODB_URI = process.env.MONGODB_LOCAL || 'mongodb://localhost:27017'
const MONGODB_DB = process.env.MONGODB_DB_NAME || 'basketballstats'

export default async function dbConnect() {
  const cache = (global.mongoose ??= { conn: null, promise: null })

  if (cache.conn) return cache.conn

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(MONGODB_URI, {
        dbName: MONGODB_DB,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      })
      .then((m) => m)
  }

  cache.conn = await cache.promise
  return cache.conn
}

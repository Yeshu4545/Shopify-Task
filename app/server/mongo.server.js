import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI ;
if (!process.env.MONGODB_URI) {
  console.warn(
    "[mongo.server] WARNING: MONGODB_URI not set. Falling back to local MongoDB at mongodb://localhost:27017/shopify-announcement-app",
  );
}
console.log("[mongo.server] Connecting to MongoDB URI:", uri);
const client = new MongoClient(uri);

let db;

export async function getMongoDb() {
  if (db) {
    return db;
  }

  await client.connect();
  db = client.db();
  return db;
}

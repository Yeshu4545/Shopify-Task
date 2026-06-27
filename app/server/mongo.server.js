import "dotenv/config";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb+srv://yashwanthyeshu27:Yeshu4545@cluster0.kddfq9g.mongodb.net/travel?retryWrites=true&w=majority&appName=Cluster0/shopify-announcement-app";
if (!process.env.MONGODB_URI) {
  console.warn(
    "[mongo.server] WARNING: MONGODB_URI not set. Falling back to local MongoDB at mongodb://localhost:27017/shopify-announcement-app",
  );
}
console.log("[mongo.server] Connecting to MongoDB URI:", uri);
const client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

let db;

export async function getMongoDb() {
  if (db) {
    return db;
  }

  await client.connect();
  db = client.db();
  return db;
}

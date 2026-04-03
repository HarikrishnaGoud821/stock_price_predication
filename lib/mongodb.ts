// lib/mongodb.ts
import { MongoClient } from "mongodb";

const uri: string = process.env.MONGODB_URI!;
if (!uri) throw new Error("MONGODB_URI is not defined");

// Global variable declaration for the MongoDB client promise
let globalMongoClientPromise: Promise<MongoClient> | undefined;

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function initMongoClientPromise(): Promise<MongoClient> {
  if (process.env.NODE_ENV === "development") {
    if (!globalMongoClientPromise) {
      const client = new MongoClient(uri);
      globalMongoClientPromise = client.connect().then(() => client);
    }
    return globalMongoClientPromise;
  }
  const client = new MongoClient(uri);
  return client.connect().then(() => client);
}

export default initMongoClientPromise() as Promise<MongoClient>;
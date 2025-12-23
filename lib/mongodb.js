import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/time-based-access';
const options = {};

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri, options);
  global._mongoClientPromise = client.connect();
}
clientPromise = global._mongoClientPromise;

export async function getDatabase() {
  const client = await clientPromise;
  return client.db();
}

// Initialize database and create TTL index
export async function initializeDatabase() {
  const db = await getDatabase();
  const grantsCollection = db.collection('grants');
  
  // Create TTL index on expiresAt field
  // MongoDB will automatically delete documents when expiresAt time is reached
  await grantsCollection.createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
  );
  
  // Create index on status for faster queries
  await grantsCollection.createIndex({ status: 1 });
  
  console.log('Database initialized with TTL index');
}

export default clientPromise;

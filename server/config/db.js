import dns from "dns";
import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/MediLook";

  // Windows / ISP DNS resolvers often block SRV lookups (querySrv ECONNREFUSED) for mongodb+srv://
  if (uri.startsWith("mongodb+srv://")) {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch {
      // Ignore if environment restricts DNS override
    }
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`[MediLook DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (err) {
    console.error(`[MediLook DB] Connection failed: ${err.message}`);
    console.error("[MediLook DB] Ensure MongoDB Compass / local mongod is running or set MONGODB_URI in .env");
    return false;
  }
}

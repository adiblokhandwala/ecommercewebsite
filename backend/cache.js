import dotenv from "dotenv"
import { createClient } from "redis";
dotenv.config()
//  Create a client object. 
export const redis = createClient({ url: process.env.REDIS_URL, disableOfflineQueue:true });

// error handling
redis.on("error", (err) => console.error("Redis error:", err.message));


await redis.connect();
console.log("Connected to Redis");

// Call this after ANY change to products
export async function invalidateProducts() {
  try {
    await redis.del("products:all")
    console.log("cache cleared: products:all")
  } catch (e) {
    console.log("Could not clear cache:", e.message)
  }
}
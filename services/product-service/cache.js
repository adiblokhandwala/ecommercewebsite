import { createClient } from "redis";

// disableOfflineQueue: if Redis is down, fail at once instead of waiting for it
export const redis = createClient({ url: process.env.REDIS_URL, disableOfflineQueue: true });

redis.on("error", (err) => console.error("Redis error:", err.message));
redis.on("ready", () => console.log("Connected to Redis"));

// Not awaited: the shop must also start without Redis. It keeps retrying in the background
redis.connect().catch(() => { });

// Call this after ANY change to products
export async function invalidateProducts() {
  try {
    await redis.del("products:all")
    console.log("cache cleared: products:all")
  } catch (e) {
    console.log("Could not clear cache:", e.message)
  }
}

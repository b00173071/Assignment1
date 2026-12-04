import "server-only";
import { createClient } from "redis";

type RedisClient = ReturnType<typeof createClient>;

const globalForRedis = globalThis as typeof globalThis & {
  redisClient?: RedisClient;
  redisConnection?: Promise<RedisClient>;
};

const client =
  globalForRedis.redisClient ??
  createClient({ url: process.env.REDIS_URL });

client.on("error", (error) => {
  console.error("Redis client error:", error);
});
globalForRedis.redisClient = client;

export async function getRedisClient() {
  if (!process.env.REDIS_URL) {
    throw new Error("Set REDIS_URL to connect to the Redis cache.");
  }

  if (!client.isOpen) {
    globalForRedis.redisConnection ??= client.connect().catch((error: unknown) => {
      globalForRedis.redisConnection = undefined;
      throw error;
    });
    await globalForRedis.redisConnection;
  }

  return client;
}

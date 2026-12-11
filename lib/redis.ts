import { Redis } from "@upstash/redis";

// Vercel's Upstash integration creates KV_REST_API_URL / KV_REST_API_TOKEN.
let client: Redis | null | undefined;

/** Returns the Redis client, or null when the env vars aren't set (e.g. local dev). */
export function getRedis(): Redis | null {
  if (client === undefined) {
    const url = process.env.KV_REST_API_URL;
    const token = process.env.KV_REST_API_TOKEN;
    client = url && token ? new Redis({ url, token }) : null;
  }
  return client;
}

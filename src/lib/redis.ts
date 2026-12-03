import Redis from "ioredis";

let redis: Redis | null = null;

function getRedis() {
  if (!redis) {
    const url = process.env.REDIS_URL;
    if (process.env.NODE_ENV === "production" && !url) {
      throw new Error("REDIS_URL must be configured in production");
    }
    redis = new Redis(url || "redis://localhost:6379", {
      lazyConnect: true,
      maxRetriesPerRequest: 2,
    });
  }
  return redis;
}

const key = (a: string, b: string) => "booth:pin:" + a + ":" + b;
export async function getPin(id: string) {
  const client = getRedis();
  let pin = await client.get(key("current", id));
  if (!pin) {
    const old = await client.get(key("current", id));
    pin = String(Math.floor(100000 + Math.random() * 900000));
    if (old) await client.set(key("prev", id), old, "EX", 10);
    await client.set(key("current", id), pin, "EX", 60);
  }
  return { pin, ttl: await client.ttl(key("current", id)) };
}
export async function rotatePin(id: string) {
  const client = getRedis();
  const old = await client.get(key("current", id));
  if (old) await client.set(key("prev", id), old, "EX", 10);
  await client.del(key("current", id));
  return getPin(id);
}
export async function validPin(id: string, pin: string) {
  const p = await getPin(id);
  return p.pin === pin || (await getRedis().get(key("prev", id))) === pin;
}
export async function rateLimit(k: string) {
  const client = getRedis();
  const n = await client.incr("rate:" + k);
  if (n === 1) await client.expire("rate:" + k, 60);
  return n <= 5;
}
export async function lock(k: string) {
  return (await getRedis().set("lock:" + k, "1", "PX", 3000, "NX")) === "OK";
}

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
  const currentKey = key("current", id);
  let pin = await client.get(currentKey);
  if (!pin) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    // SET NX makes concurrent first reads converge on one valid PIN.
    await client.set(currentKey, candidate, "EX", 60, "NX");
    pin = await client.get(currentKey);
  }
  return { pin: pin!, ttl: await client.ttl(currentKey) };
}
export async function rotatePin(id: string) {
  const client = getRedis();
  const currentKey = key("current", id);
  const prevKey = key("prev", id);
  const next = String(Math.floor(100000 + Math.random() * 900000));
  const script = `
    local old = redis.call('GET', KEYS[1])
    if old then redis.call('SET', KEYS[2], old, 'EX', 10) end
    redis.call('SET', KEYS[1], ARGV[1], 'EX', 60)
    return ARGV[1]
  `;
  await client.eval(script, 2, currentKey, prevKey, next);
  return { pin: next, ttl: 60 };
}
export async function validPin(id: string, pin: string) {
  const p = await getPin(id);
  return p.pin === pin || (await getRedis().get(key("prev", id))) === pin;
}
export async function rateLimit(k: string) {
  const client = getRedis();
  const script = `
    local n = redis.call('INCR', KEYS[1])
    if n == 1 then redis.call('EXPIRE', KEYS[1], 60) end
    return n
  `;
  const n = Number(await client.eval(script, 1, "rate:" + k));
  return n <= 5;
}

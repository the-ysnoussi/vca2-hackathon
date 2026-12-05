/** In-memory sliding window per key. Per server instance only: enough to protect the AI budget during the demo. */
const hits = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  limit = 20,
  windowMs = 5 * 60_000,
  now = Date.now(),
): { allowed: boolean; retryAfterSeconds: number } {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

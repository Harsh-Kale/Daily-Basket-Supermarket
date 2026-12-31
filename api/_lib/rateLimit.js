const buckets = new Map();

/**
 * Simple sliding-window in-memory rate limiter for serverless endpoints.
 */
export function checkRateLimit(key, { maxRequests = 20, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key) || { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (entry.timestamps.length >= maxRequests) {
    buckets.set(key, entry);
    return { allowed: false, retryAfterMs: windowMs - (now - entry.timestamps[0]) };
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);
  return { allowed: true, remaining: maxRequests - entry.timestamps.length };
}

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

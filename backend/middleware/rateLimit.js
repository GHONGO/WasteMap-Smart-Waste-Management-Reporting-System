// Small in-memory limiter: enough for a single server instance.
const hits = new Map();

export const rateLimit = (req, res, next) => {
  const now = Date.now();
  const recent = (hits.get(req.ip) || []).filter((time) => now - time < 15 * 60 * 1000);
  if (recent.length >= 30) return res.status(429).json({ message: 'Too many attempts. Try again later.' });
  hits.set(req.ip, [...recent, now]);
  next();
};

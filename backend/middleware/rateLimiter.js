// Simple in-memory rate limiter for AI summarization
// In production, consider using Redis for distributed rate limiting

const rateLimitMap = new Map();

/**
 * Rate limiter middleware for AI summarization
 * Limits each user to 10 summaries per hour
 */
const aiRateLimiter = (req, res, next) => {
  const userId = req.user?.id?.toString();
  
  if (!userId) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const now = Date.now();
  const oneHour = 60 * 60 * 1000; // 1 hour in milliseconds
  const maxRequests = 10;

  // Get user's rate limit data
  const userLimit = rateLimitMap.get(userId);

  if (!userLimit) {
    // First request - initialize
    rateLimitMap.set(userId, {
      count: 1,
      resetTime: now + oneHour,
    });
    return next();
  }

  // Check if reset time has passed
  if (now > userLimit.resetTime) {
    // Reset the counter
    rateLimitMap.set(userId, {
      count: 1,
      resetTime: now + oneHour,
    });
    return next();
  }

  // Check if user has exceeded limit
  if (userLimit.count >= maxRequests) {
    const remainingTime = Math.ceil((userLimit.resetTime - now) / 1000 / 60); // minutes
    return res.status(429).json({ 
      message: `Rate limit exceeded. Please try again in ${remainingTime} minute(s).`,
      retryAfter: remainingTime
    });
  }

  // Increment count
  userLimit.count++;
  rateLimitMap.set(userId, userLimit);

  // Clean up old entries periodically (every hour)
  if (rateLimitMap.size > 1000) {
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }

  next();
};

module.exports = { aiRateLimiter };



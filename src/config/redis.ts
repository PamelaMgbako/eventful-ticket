import { createClient } from 'redis';

// Create Redis client using environment configuration
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});
// Add error listener
redisClient.on('error', (err) => {
  console.error('Redis error:', err);
});

// Export Redis client
export default redisClient;
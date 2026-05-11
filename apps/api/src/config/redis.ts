import { Redis } from 'ioredis';
import { config } from './index';
import { logger } from '../utils/logger';

let redisClient: Redis;

export const getRedis = (): Redis => {
  if (!redisClient) {
    redisClient = new Redis(config.redis.url, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: false,
      lazyConnect: true,
    });

    redisClient.on('connect', () => logger.info('Redis connected'));
    redisClient.on('error', (err) => logger.error('Redis error:', err));
    redisClient.on('close', () => logger.warn('Redis connection closed'));
  }
  return redisClient;
};

export const connectRedis = async (): Promise<void> => {
  const redis = getRedis();
  await redis.connect().catch(() => {
    logger.warn('Redis unavailable — some features may be degraded');
  });
};

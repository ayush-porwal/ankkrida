import Redis from 'ioredis';
import { config } from '../config/index.js';

// Redis client for pub/sub
export const redis = new Redis(config.redisUrl, {
  maxRetriesPerRequest: 3,
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

// Separate Redis client for subscriptions
export const redisSub = new Redis(config.redisUrl);

// Separate Redis client for publishing
export const redisPub = new Redis(config.redisUrl);

// Event channels
export const REDIS_CHANNELS = {
  SESSION_UPDATED: 'session:updated',
  PARTICIPANT_JOINED: 'participant:joined',
  PARTICIPANT_LEFT: 'participant:left',
  VOTE_SUBMITTED: 'vote:submitted',
  VOTES_REVEALED: 'votes:revealed',
  VOTES_RESET: 'votes:reset',
  TICKET_CHANGED: 'ticket:changed',
  WHEEL_SPUN: 'wheel:spun',
  REACTION_SENT: 'reaction:sent',
} as const;

// Helper to publish events
export async function publishEvent(channel: string, data: unknown) {
  await redisPub.publish(channel, JSON.stringify(data));
}

// Helper to manage session presence
export async function setParticipantOnline(sessionId: string, participantId: string) {
  const key = `session:${sessionId}:presence`;
  await redis.sadd(key, participantId);
  await redis.expire(key, 86400); // 24 hours
}

export async function setParticipantOffline(sessionId: string, participantId: string) {
  const key = `session:${sessionId}:presence`;
  await redis.srem(key, participantId);
}

export async function getOnlineParticipants(sessionId: string): Promise<string[]> {
  const key = `session:${sessionId}:presence`;
  return await redis.smembers(key);
}

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

redis.on('error', (err) => {
  console.error('❌ Redis error:', err);
});

// Graceful shutdown
process.on('beforeExit', async () => {
  await redis.quit();
  await redisSub.quit();
  await redisPub.quit();
});

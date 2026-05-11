import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
};

const optional = (key: string, fallback: string): string =>
  process.env[key] ?? fallback;

export const config = {
  env: optional('NODE_ENV', 'development'),
  port: parseInt(optional('PORT', '4000'), 10),

  mongo: {
    uri: optional('MONGO_URI', 'mongodb://localhost:27017/esprit'),
  },

  redis: {
    url: optional('REDIS_URL', 'redis://localhost:6379'),
  },

  jwt: {
    secret: optional('JWT_SECRET', 'dev_jwt_secret_change_in_prod'),
    refreshSecret: optional('JWT_REFRESH_SECRET', 'dev_refresh_secret_change_in_prod'),
    expiresIn: optional('JWT_EXPIRES_IN', '15m'),
    refreshExpiresIn: optional('JWT_REFRESH_EXPIRES_IN', '7d'),
  },

  s3: {
    endpoint: optional('S3_ENDPOINT', 'http://localhost:9000'),
    accessKey: optional('S3_ACCESS_KEY', 'minioadmin'),
    secretKey: optional('S3_SECRET_KEY', 'minioadmin'),
    bucket: optional('S3_BUCKET', 'esprit-uploads'),
  },

  smtp: {
    host: optional('SMTP_HOST', 'localhost'),
    port: parseInt(optional('SMTP_PORT', '1025'), 10),
    user: optional('SMTP_USER', ''),
    pass: optional('SMTP_PASS', ''),
    from: optional('EMAIL_FROM', 'ESPRIT Hub <noreply@esprit.tn>'),
  },

  ai: {
    grokApiKey: optional('GROK_API_KEY', ''),
    grokApiUrl: optional('GROK_API_URL', 'https://api.x.ai/v1'),
    openaiApiKey: optional('OPENAI_API_KEY', ''),
    pineconeApiKey: optional('PINECONE_API_KEY', ''),
    pineconeIndex: optional('PINECONE_INDEX', 'esprit-procedures'),
  },

  client: {
    url: optional('CLIENT_URL', 'http://localhost:5173'),
  },

  security: {
    bcryptRounds: parseInt(optional('BCRYPT_ROUNDS', '12'), 10),
    rateLimitWindowMs: parseInt(optional('RATE_LIMIT_WINDOW_MS', '900000'), 10),
    rateLimitMax: parseInt(optional('RATE_LIMIT_MAX', '100'), 10),
    loginRateLimitMax: parseInt(optional('LOGIN_RATE_LIMIT_MAX', '5'), 10),
  },

  twilio: {
    accountSid: optional('TWILIO_ACCOUNT_SID', ''),
    authToken: optional('TWILIO_AUTH_TOKEN', ''),
    phoneNumber: optional('TWILIO_PHONE_NUMBER', ''),
  },
} as const;

export const isDev = config.env === 'development';
export const isProd = config.env === 'production';
export const isTest = config.env === 'test';

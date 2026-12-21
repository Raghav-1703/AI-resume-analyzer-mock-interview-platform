import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_ENV_VARS = ['DATABASE_URL', 'JWT_SECRET', 'GEMINI_API_KEY'];

for (const key of REQUIRED_ENV_VARS) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const rawSaltRounds = process.env.BCRYPT_SALT_ROUNDS;
const bcryptSaltRounds = rawSaltRounds ? Number.parseInt(rawSaltRounds, 10) : 12;

if (!Number.isInteger(bcryptSaltRounds) || bcryptSaltRounds < 1) {
  throw new Error('BCRYPT_SALT_ROUNDS must be a positive integer');
}

const rawPort = process.env.PORT;
const port = rawPort ? Number.parseInt(rawPort, 10) : 5000;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number (1-65535)');
}

const frontendUrls = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

export const config = {
  port,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptSaltRounds,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  frontendUrls,
};

export default config;

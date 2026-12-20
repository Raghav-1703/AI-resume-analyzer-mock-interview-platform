import dotenv from 'dotenv';

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error('Missing required environment variable: JWT_SECRET');
}

if (!process.env.GEMINI_API_KEY) {
  throw new Error('Missing required environment variable: GEMINI_API_KEY');
}

const rawSaltRounds = process.env.BCRYPT_SALT_ROUNDS;
const bcryptSaltRounds = rawSaltRounds ? Number.parseInt(rawSaltRounds, 10) : 12;

if (!Number.isInteger(bcryptSaltRounds) || bcryptSaltRounds < 1) {
  throw new Error('BCRYPT_SALT_ROUNDS must be a positive integer');
}

export const config = {
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptSaltRounds,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
};

export default config;

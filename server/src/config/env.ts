import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Try to find .env file - npm workspaces runs from project root
let envPath = path.resolve(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  // Fallback: running from server directory
  envPath = path.resolve(process.cwd(), '../.env');
}
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
} else {
  dotenv.config();
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000').transform(Number),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // Database
  DATABASE_PATH: z.string().default('./data/family-dashboard.db'),

  // Weather API
  WEATHER_API_KEY: z.string().optional(),
  WEATHER_API_BASE_URL: z.string().default('https://api.openweathermap.org/data/2.5'),

  // Google Calendar
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_REDIRECT_URI: z.string().default('http://localhost:3000/api/calendar/oauth/callback'),

  // Alexa
  ALEXA_CLIENT_ID: z.string().optional(),
  ALEXA_CLIENT_SECRET: z.string().optional(),
  ALEXA_REDIRECT_URI: z.string().default('http://localhost:3000/api/smart-home/oauth/callback'),

  // Security
  SESSION_SECRET: z.string().default('change-me-in-production'),
  JWT_SECRET: z.string().default('change-me-in-production'),

  // Cache TTL (in seconds)
  CACHE_TTL_WEATHER: z.string().default('1800').transform(Number),
  CACHE_TTL_CALENDAR: z.string().default('900').transform(Number),

  // Rate Limiting
  RATE_LIMIT_WINDOW: z.string().default('60000').transform(Number),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100').transform(Number),

  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(): EnvConfig {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('Environment validation failed:');
    console.error(result.error.format());
    process.exit(1);
  }

  return result.data;
}

export const config = validateEnv();

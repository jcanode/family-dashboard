import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/env.js';
import { initDatabase, closeDatabase } from './config/database.js';
import { logger } from './config/logger.js';
import { errorHandler, requestLogger, rateLimiter } from './middleware/index.js';
import { routes } from './routes/index.js';

const app = express();

// Parse CORS origins - supports comma-separated list
function getCorsOrigins(origin: string): string | string[] {
  if (origin === '*') return '*';
  const origins = origin.split(',').map(o => o.trim()).filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
}

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: getCorsOrigins(config.CORS_ORIGIN),
    credentials: true,
  })
);

// Request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(requestLogger);

// Rate limiting
app.use('/api', rateLimiter);

// API routes
app.use('/api', routes);

// Error handling
app.use(errorHandler);

// Graceful shutdown
function shutdown() {
  logger.info('Shutting down server...');
  closeDatabase();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start server
async function bootstrap() {
  try {
    // Initialize database
    initDatabase();

    app.listen(config.PORT, '0.0.0.0', () => {
      logger.info(`Server running on http://0.0.0.0:${config.PORT}`);
      logger.info(`Environment: ${config.NODE_ENV}`);
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

bootstrap();

export { app };

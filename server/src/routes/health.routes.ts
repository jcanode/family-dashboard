import { Router, Request, Response } from 'express';
import type { ApiResponse } from '@family-dashboard/shared';

const router = Router();

interface HealthStatus {
  status: 'ok' | 'degraded' | 'error';
  timestamp: string;
  uptime: number;
}

router.get('/', (_req: Request, res: Response<ApiResponse<HealthStatus>>) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

export { router as healthRoutes };

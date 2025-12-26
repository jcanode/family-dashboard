import { Router } from 'express';
import { z } from 'zod';
import { getDatabase } from '../config/database.js';
import type { Setting, ApiResponse } from '@family-dashboard/shared';

const router = Router();

const updateSettingSchema = z.object({
  value: z.string(),
});

// GET /api/settings
router.get('/', async (_req, res, next) => {
  try {
    const db = getDatabase();
    const settings = db.prepare('SELECT * FROM settings').all() as Setting[];

    // Convert to object for easier client consumption
    const settingsObj = settings.reduce(
      (acc, setting) => {
        acc[setting.key] = setting.value;
        return acc;
      },
      {} as Record<string, string>
    );

    res.json({
      success: true,
      data: settingsObj,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/settings/:key
router.put('/:key', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { key } = req.params;
    const data = updateSettingSchema.parse(req.body);

    db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = ?
    `).run(key, data.value, new Date().toISOString(), data.value, new Date().toISOString());

    const setting = db.prepare('SELECT * FROM settings WHERE key = ?').get(key) as Setting;

    res.json({
      success: true,
      data: setting,
    });
  } catch (error) {
    next(error);
  }
});

export { router as settingsRoutes };

import { Router } from 'express';
import { z } from 'zod';
import { getDatabase } from '../config/database.js';
import type { User, ApiResponse } from '@family-dashboard/shared';

const router = Router();

const createUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().optional(),
  avatarColor: z.string().optional(),
});

const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
  avatarColor: z.string().optional(),
});

// GET /api/users
router.get('/', async (_req, res, next) => {
  try {
    const db = getDatabase();
    const users = db.prepare('SELECT * FROM users ORDER BY name ASC').all() as User[];

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/users
router.post('/', async (req, res, next) => {
  try {
    const db = getDatabase();
    const data = createUserSchema.parse(req.body);

    const result = db.prepare(`
      INSERT INTO users (name, email, avatar_color)
      VALUES (?, ?, ?)
    `).run(data.name, data.email || null, data.avatarColor || null);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as User;

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:id
router.put('/:id', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const data = updateUserSchema.parse(req.body);

    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'User not found',
      });
      return;
    }

    const updates: string[] = [];
    const values: (string | null)[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.email !== undefined) {
      updates.push('email = ?');
      values.push(data.email);
    }
    if (data.avatarColor !== undefined) {
      updates.push('avatar_color = ?');
      values.push(data.avatarColor);
    }

    if (updates.length > 0) {
      values.push(id);
      db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User;

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/users/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'User not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'User deleted',
    });
  } catch (error) {
    next(error);
  }
});

export { router as userRoutes };

import { Router } from 'express';
import { z } from 'zod';
import { getDatabase } from '../config/database.js';
import type { GroceryItem, ApiResponse } from '@family-dashboard/shared';

const router = Router();

const createGrocerySchema = z.object({
  name: z.string().min(1).max(200),
  quantity: z.string().optional(),
  category: z.string().optional(),
  notes: z.string().optional(),
  priority: z.number().optional().default(0),
});

const updateGrocerySchema = z.object({
  name: z.string().min(1).max(200).optional(),
  quantity: z.string().optional(),
  category: z.string().optional(),
  purchased: z.boolean().optional(),
  notes: z.string().optional(),
  priority: z.number().optional(),
});

// GET /api/grocery/items
router.get('/items', async (_req, res, next) => {
  try {
    const db = getDatabase();
    const items = db.prepare(`
      SELECT * FROM grocery_items ORDER BY purchased ASC, priority DESC, created_at DESC
    `).all() as GroceryItem[];

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/grocery/items
router.post('/items', async (req, res, next) => {
  try {
    const db = getDatabase();
    const data = createGrocerySchema.parse(req.body);

    const result = db.prepare(`
      INSERT INTO grocery_items (name, quantity, category, notes, priority)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      data.name,
      data.quantity || null,
      data.category || null,
      data.notes || null,
      data.priority
    );

    const item = db.prepare('SELECT * FROM grocery_items WHERE id = ?').get(result.lastInsertRowid) as GroceryItem;

    res.status(201).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/grocery/items/:id
router.put('/items/:id', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const data = updateGrocerySchema.parse(req.body);

    const existing = db.prepare('SELECT * FROM grocery_items WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Grocery item not found',
      });
      return;
    }

    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.quantity !== undefined) {
      updates.push('quantity = ?');
      values.push(data.quantity);
    }
    if (data.category !== undefined) {
      updates.push('category = ?');
      values.push(data.category);
    }
    if (data.purchased !== undefined) {
      updates.push('purchased = ?');
      values.push(data.purchased ? 1 : 0);
      if (data.purchased) {
        updates.push('purchased_at = ?');
        values.push(new Date().toISOString());
      }
    }
    if (data.notes !== undefined) {
      updates.push('notes = ?');
      values.push(data.notes);
    }
    if (data.priority !== undefined) {
      updates.push('priority = ?');
      values.push(data.priority);
    }

    if (updates.length > 0) {
      values.push(Number(id));
      db.prepare(`UPDATE grocery_items SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }

    const item = db.prepare('SELECT * FROM grocery_items WHERE id = ?').get(id) as GroceryItem;

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/grocery/items/:id
router.delete('/items/:id', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    const result = db.prepare('DELETE FROM grocery_items WHERE id = ?').run(id);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Grocery item not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Grocery item deleted',
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/grocery/items/:id/purchase
router.patch('/items/:id/purchase', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    db.prepare(`
      UPDATE grocery_items SET purchased = 1, purchased_at = ? WHERE id = ?
    `).run(new Date().toISOString(), id);

    const item = db.prepare('SELECT * FROM grocery_items WHERE id = ?').get(id) as GroceryItem;

    if (!item) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Grocery item not found',
      });
      return;
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/grocery/clear-purchased
router.post('/clear-purchased', async (_req, res, next) => {
  try {
    const db = getDatabase();
    const result = db.prepare('DELETE FROM grocery_items WHERE purchased = 1').run();

    res.json({
      success: true,
      message: `Cleared ${result.changes} purchased items`,
    });
  } catch (error) {
    next(error);
  }
});

export { router as groceryRoutes };

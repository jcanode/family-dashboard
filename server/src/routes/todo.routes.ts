import { Router } from 'express';
import { z } from 'zod';
import { getDatabase } from '../config/database.js';
import type { Todo, CreateTodoRequest, ApiResponse } from '@family-dashboard/shared';

const router = Router();

const createTodoSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  priority: z.enum(['high', 'medium', 'low']).optional().default('medium'),
  dueDate: z.string().optional(),
  assignedTo: z.number().optional(),
  category: z.string().optional(),
  listId: z.number().optional().default(1),
});

const updateTodoSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().optional(),
  priority: z.enum(['high', 'medium', 'low']).optional(),
  status: z.enum(['active', 'completed', 'archived']).optional(),
  dueDate: z.string().optional(),
  assignedTo: z.number().optional(),
  category: z.string().optional(),
});

// GET /api/todos
router.get('/', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { list, status } = req.query;

    let query = 'SELECT * FROM todos WHERE 1=1';
    const params: (string | number)[] = [];

    if (list) {
      query += ' AND list_id = ?';
      params.push(Number(list));
    }

    if (status) {
      query += ' AND status = ?';
      params.push(String(status));
    }

    query += ' ORDER BY created_at DESC';

    const todos = db.prepare(query).all(...params) as Todo[];

    res.json({
      success: true,
      data: todos,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/todos
router.post('/', async (req, res, next) => {
  try {
    const db = getDatabase();
    const data = createTodoSchema.parse(req.body) as CreateTodoRequest;

    const result = db.prepare(`
      INSERT INTO todos (title, description, priority, due_date, assigned_to, category, list_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.title,
      data.description || null,
      data.priority,
      data.dueDate || null,
      data.assignedTo || null,
      data.category || null,
      data.listId
    );

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid) as Todo;

    res.status(201).json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/todos/:id
router.put('/:id', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const data = updateTodoSchema.parse(req.body);

    const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
    if (!existing) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Todo not found',
      });
      return;
    }

    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.title !== undefined) {
      updates.push('title = ?');
      values.push(data.title);
    }
    if (data.description !== undefined) {
      updates.push('description = ?');
      values.push(data.description);
    }
    if (data.priority !== undefined) {
      updates.push('priority = ?');
      values.push(data.priority);
    }
    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
      if (data.status === 'completed') {
        updates.push('completed_at = ?');
        values.push(new Date().toISOString());
      }
    }
    if (data.dueDate !== undefined) {
      updates.push('due_date = ?');
      values.push(data.dueDate);
    }
    if (data.assignedTo !== undefined) {
      updates.push('assigned_to = ?');
      values.push(data.assignedTo);
    }
    if (data.category !== undefined) {
      updates.push('category = ?');
      values.push(data.category);
    }

    if (updates.length > 0) {
      values.push(Number(id));
      db.prepare(`UPDATE todos SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as Todo;

    res.json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/todos/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    const result = db.prepare('DELETE FROM todos WHERE id = ?').run(id);

    if (result.changes === 0) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Todo not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Todo deleted',
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/todos/:id/complete
router.patch('/:id/complete', async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;

    db.prepare(`
      UPDATE todos SET status = 'completed', completed_at = ? WHERE id = ?
    `).run(new Date().toISOString(), id);

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id) as Todo;

    if (!todo) {
      res.status(404).json({
        success: false,
        error: 'Not found',
        message: 'Todo not found',
      });
      return;
    }

    res.json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
});

export { router as todoRoutes };

import Database from 'better-sqlite3';
import { config } from './env.js';
import { logger } from './logger.js';
import fs from 'fs';
import path from 'path';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function initDatabase(): Database.Database {
  if (db) {
    return db;
  }

  // Ensure data directory exists
  const dbDir = path.dirname(config.DATABASE_PATH);
  if (dbDir !== '.' && dbDir !== ':memory:' && !fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(config.DATABASE_PATH);

  // Enable WAL mode for better concurrent performance
  db.pragma('journal_mode = WAL');

  // Initialize schema
  initSchema(db);

  logger.info(`Database initialized at ${config.DATABASE_PATH}`);

  return db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    -- Users/Family Members
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT,
      avatar_color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Todo Items
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      priority TEXT CHECK(priority IN ('high', 'medium', 'low')),
      status TEXT CHECK(status IN ('active', 'completed', 'archived')) DEFAULT 'active',
      due_date DATETIME,
      assigned_to INTEGER,
      category TEXT,
      list_id INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    );

    -- Grocery Items
    CREATE TABLE IF NOT EXISTS grocery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity TEXT,
      category TEXT,
      purchased BOOLEAN DEFAULT 0,
      notes TEXT,
      priority INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      purchased_at DATETIME
    );

    -- Recipes
    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      servings INTEGER DEFAULT 4,
      prep_time INTEGER,
      cook_time INTEGER,
      instructions TEXT,
      favorite BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Recipe Ingredients
    CREATE TABLE IF NOT EXISTS recipe_ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL,
      ingredient_name TEXT NOT NULL,
      quantity TEXT,
      unit TEXT,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
    );

    -- Meal Plan
    CREATE TABLE IF NOT EXISTS meal_plan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER,
      meal_name TEXT,
      meal_date DATE NOT NULL,
      meal_type TEXT CHECK(meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
      notes TEXT,
      FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE SET NULL
    );

    -- Smart Home Scenes
    CREATE TABLE IF NOT EXISTS smart_home_scenes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      alexa_scene_id TEXT,
      is_favorite BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Settings/Configuration
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Calendar Accounts
    CREATE TABLE IF NOT EXISTS calendar_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      account_email TEXT NOT NULL UNIQUE,
      account_name TEXT,
      access_token TEXT NOT NULL,
      refresh_token TEXT NOT NULL,
      token_expiry DATETIME,
      is_active BOOLEAN DEFAULT 1,
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Cached Weather Data
    CREATE TABLE IF NOT EXISTS weather_cache (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      location TEXT NOT NULL,
      data TEXT NOT NULL,
      cached_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Create indexes for common queries
    CREATE INDEX IF NOT EXISTS idx_todos_status ON todos(status);
    CREATE INDEX IF NOT EXISTS idx_todos_list_id ON todos(list_id);
    CREATE INDEX IF NOT EXISTS idx_grocery_purchased ON grocery_items(purchased);
    CREATE INDEX IF NOT EXISTS idx_meal_plan_date ON meal_plan(meal_date);
  `);

  // Insert default settings if not exists
  const defaultSettings = [
    ['location', 'New York, NY'],
    ['temperatureUnit', 'fahrenheit'],
    ['timeFormat', '12h'],
    ['dateFormat', 'MM/DD/YYYY'],
    ['theme', 'auto'],
    ['refreshInterval', '30000'],
  ];

  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)
  `);

  for (const [key, value] of defaultSettings) {
    insertSetting.run(key, value);
  }
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    logger.info('Database connection closed');
  }
}

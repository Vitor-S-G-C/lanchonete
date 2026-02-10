import fs from "node:fs/promises";
import path from "node:path";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.resolve(__dirname, "../data/lanchonete.sqlite");

async function ensureDataDir() {
  await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
}

export async function getDb() {
  await ensureDataDir();
  return open({
    filename: DB_FILE,
    driver: sqlite3.Database,
  });
}

async function createSchema(db) {
  await db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      category_id INTEGER NOT NULL,
      image_url TEXT,
      available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      total REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (item_id) REFERENCES items(id)
    );
  `);
}

async function seedIfEmpty(db) {
  const row = await db.get("SELECT COUNT(*) as count FROM items");
  if (row && row.count > 0) return;

  const itemsPath = path.resolve(__dirname, "../../src/data/items.json");
  const raw = await fs.readFile(itemsPath, "utf-8");
  const itemsData = JSON.parse(raw);
  const items = Object.values(itemsData);

  const categoryMap = new Map();
  for (const item of items) {
    if (!categoryMap.has(item.category)) {
      const result = await db.run("INSERT INTO categories (name) VALUES (?)", [item.category]);
      categoryMap.set(item.category, result.lastID);
    }
  }

  const insertItem = await db.prepare(
    "INSERT INTO items (id, name, price, category_id, image_url, available) VALUES (?, ?, ?, ?, ?, 1)"
  );
  try {
    for (const item of items) {
      const categoryId = categoryMap.get(item.category);
      await insertItem.run([item.id, item.name, item.price, categoryId, item.imgUrl]);
    }
  } finally {
    await insertItem.finalize();
  }
}

export async function initDb() {
  const db = await getDb();
  await createSchema(db);
  await seedIfEmpty(db);
  return db;
}

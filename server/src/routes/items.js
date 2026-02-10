import express from "express";
import { getDb } from "../db.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const db = await getDb();
    const { category, available } = req.query;
    const params = [];
    const where = [];

    if (category) {
      if (Number.isFinite(Number(category))) {
        where.push("categories.id = ?");
        params.push(Number(category));
      } else {
        where.push("categories.name = ?");
        params.push(String(category));
      }
    }

    if (available !== undefined) {
      where.push("items.available = ?");
      params.push(available === "true" ? 1 : 0);
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const rows = await db.all(
      `
        SELECT items.id, items.name, items.price, items.image_url as imageUrl,
               items.available, categories.name as category
        FROM items
        JOIN categories ON categories.id = items.category_id
        ${whereSql}
        ORDER BY items.name ASC
      `,
      params
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const db = await getDb();
    const item = await db.get(
      `
      SELECT items.id, items.name, items.price, items.image_url as imageUrl,
             items.available, categories.name as category
      FROM items
      JOIN categories ON categories.id = items.category_id
      WHERE items.id = ?
    `,
      [Number(req.params.id)]
    );

    if (!item) {
      return res.status(404).json({ error: "item_not_found" });
    }

    return res.json(item);
  } catch (err) {
    next(err);
  }
});

export default router;

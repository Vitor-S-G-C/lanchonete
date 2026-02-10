import express from "express";
import { getDb } from "../db.js";

const router = express.Router();

function normalizeItems(items = []) {
  return items
    .filter((item) => item && Number(item.quantity) > 0)
    .map((item) => ({
      itemId: Number(item.itemId ?? item.id),
      quantity: Number(item.quantity),
    }))
    .filter((item) => Number.isFinite(item.itemId));
}

router.post("/", async (req, res, next) => {
  try {
    const db = await getDb();
    const items = normalizeItems(req.body.items);

    if (!items.length) {
      return res.status(400).json({ error: "items_required" });
    }

    const ids = items.map((item) => item.itemId);
    const placeholders = ids.map(() => "?").join(", ");
    const rows = await db.all(
      `SELECT id, price FROM items WHERE id IN (${placeholders})`,
      ids
    );

    const priceMap = new Map(rows.map((row) => [row.id, row.price]));
    if (priceMap.size !== ids.length) {
      return res.status(400).json({ error: "invalid_item" });
    }

    const total = items.reduce(
      (sum, item) => sum + priceMap.get(item.itemId) * item.quantity,
      0
    );

    await db.exec("BEGIN");
    try {
      const orderResult = await db.run(
        "INSERT INTO orders (customer_name, notes, status, total) VALUES (?, ?, 'pending', ?)",
        [req.body.customerName || null, req.body.notes || null, total]
      );

      const insertItem = await db.prepare(
        "INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)"
      );

      try {
        for (const item of items) {
          const price = priceMap.get(item.itemId);
          await insertItem.run([orderResult.lastID, item.itemId, item.quantity, price]);
        }
      } finally {
        await insertItem.finalize();
      }

      await db.exec("COMMIT");

      res.status(201).json({
        id: orderResult.lastID,
        status: "pending",
        total,
      });
    } catch (error) {
      await db.exec("ROLLBACK");
      throw error;
    }
  } catch (err) {
    next(err);
  }
});

router.get("/", async (_req, res, next) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      "SELECT id, customer_name as customerName, status, total, created_at as createdAt FROM orders ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const db = await getDb();
    const order = await db.get(
      "SELECT id, customer_name as customerName, notes, status, total, created_at as createdAt FROM orders WHERE id = ?",
      [Number(req.params.id)]
    );

    if (!order) {
      return res.status(404).json({ error: "order_not_found" });
    }

    const items = await db.all(
      `
        SELECT order_items.item_id as itemId, items.name, order_items.quantity,
               order_items.price, items.image_url as imageUrl
        FROM order_items
        JOIN items ON items.id = order_items.item_id
        WHERE order_items.order_id = ?
      `,
      [Number(req.params.id)]
    );

    res.json({ ...order, items });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const db = await getDb();
    const status = String(req.body.status || "").trim();
    const allowed = new Set(["pending", "preparing", "ready", "delivered", "canceled"]);

    if (!allowed.has(status)) {
      return res.status(400).json({ error: "invalid_status" });
    }

    const result = await db.run("UPDATE orders SET status = ? WHERE id = ?", [
      status,
      Number(req.params.id),
    ]);

    if (result.changes === 0) {
      return res.status(404).json({ error: "order_not_found" });
    }

    res.json({ id: Number(req.params.id), status });
  } catch (err) {
    next(err);
  }
});

export default router;

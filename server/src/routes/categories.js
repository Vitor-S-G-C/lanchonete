import express from "express";
import { getDb } from "../db.js";

const router = express.Router();

router.get("/", async (_req, res, next) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      "SELECT id, name FROM categories ORDER BY name ASC"
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;

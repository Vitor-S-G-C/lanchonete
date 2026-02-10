import express from "express";
import cors from "cors";
import itemsRouter from "./routes/items.js";
import categoriesRouter from "./routes/categories.js";
import ordersRouter from "./routes/orders.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/items", itemsRouter);
app.use("/categories", categoriesRouter);
app.use("/orders", ordersRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "internal_error" });
});

export default app;

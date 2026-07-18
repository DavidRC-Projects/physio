import { Router } from "express";
import pool from "../db/pool.js";
import { cleanProductId } from "../middleware/validate.js";

const router = Router();

function formatProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    pricePence: row.price_pence,
    price: `£${(row.price_pence / 100).toFixed(2)}`,
    imageSrc: row.image_src,
    imageAlt: row.image_alt,
    badge: row.badge,
  };
}

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM products WHERE active = TRUE ORDER BY category, name`,
    );
    res.json({ products: result.rows.map(formatProduct) });
  } catch (err) {
    console.error("GET /api/products:", err);
    res.status(500).json({ error: "Could not load products" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const productId = cleanProductId(req.params.id);
    if (productId.error) {
      return res.status(400).json({ error: productId.error });
    }

    const result = await pool.query(
      `SELECT * FROM products WHERE id = $1 AND active = TRUE`,
      [productId.value],
    );
    if (!result.rows[0]) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ product: formatProduct(result.rows[0]) });
  } catch (err) {
    console.error("GET /api/products/:id:", err);
    res.status(500).json({ error: "Could not load product" });
  }
});

export default router;

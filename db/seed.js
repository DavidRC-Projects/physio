import pool from "./pool.js";
import { products } from "../client/src/data/products.js";

function poundsToPence(price) {
  return Math.round(Number(String(price).replace(/[£,\s]/g, "")) * 100);
}

async function seed() {
  for (const product of products) {
    await pool.query(
      `INSERT INTO products
        (id, name, category, description, price_pence, image_src, image_alt, badge, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         category = EXCLUDED.category,
         description = EXCLUDED.description,
         price_pence = EXCLUDED.price_pence,
         image_src = EXCLUDED.image_src,
         image_alt = EXCLUDED.image_alt,
         badge = EXCLUDED.badge,
         active = TRUE`,
      [
        product.id,
        product.name,
        product.category,
        product.description,
        poundsToPence(product.price),
        product.imageSrc,
        product.imageAlt,
        product.badge || null,
      ],
    );
  }

  console.log(`Seeded ${products.length} products.`);
  await pool.end();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await pool.end();
  process.exit(1);
});

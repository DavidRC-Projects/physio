import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pool from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function migrate() {
  // migrate-stripe.sql must run after schema so existing DBs get Stripe columns
  // before any code that relies on them. Index creation lives only there so
  // CREATE TABLE IF NOT EXISTS (old schema) does not fail on missing columns.
  const files = ["schema.sql", "migrate-stripe.sql"];

  for (const file of files) {
    const fullPath = path.join(__dirname, file);
    if (!fs.existsSync(fullPath)) continue;
    const sql = fs.readFileSync(fullPath, "utf8");
    await pool.query(sql);
    console.log(`Applied ${file}`);
  }

  console.log("Schema applied successfully.");
  await pool.end();
}

migrate().catch(async (err) => {
  console.error("Migration failed:", err);
  await pool.end();
  process.exit(1);
});

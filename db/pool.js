import pg from "pg";
import "dotenv/config";

const { Pool } = pg;

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || "postgresql://localhost:5432/cloudphysio",
});

pool.on("error", (err) => {
  console.error("Unexpected Postgres pool error:", err);
});

export default pool;

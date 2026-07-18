import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import "dotenv/config";

import pool from "./db/pool.js";
import bookingsRouter from "./routes/bookings.js";
import productsRouter from "./routes/products.js";
import cartRouter from "./routes/cart.js";
import stripeWebhookRouter from "./routes/stripeWebhook.js";
import { assertServerEnv } from "./middleware/safeEnv.js";

assertServerEnv();

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === "production";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  helmet({
    // SPA assets are served from the same origin; keep CSP off until tuned for Vite.
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  }),
);

// Stripe webhooks need the raw body for signature verification
app.use(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookRouter,
);

app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false, limit: "32kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many submissions. Please try again later." },
});

app.use("/api", apiLimiter);

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    const payload = {
      ok: true,
      message: "Express API and Postgres are running",
    };
    // Do not advertise payment config to the public in production
    if (!isProd) {
      payload.stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
    }
    res.json(payload);
  } catch (err) {
    console.error("Health check DB error:", err.message);
    res.status(503).json({
      ok: false,
      message: "API is up but Postgres is not reachable",
    });
  }
});

app.use("/api/bookings", writeLimiter, bookingsRouter);
app.use("/api/products", productsRouter);
app.use("/api/cart", writeLimiter, cartRouter);

app.use(express.static(path.join(__dirname, "client/dist")));

app.get("/{*splat}", (req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }

  res.sendFile(path.join(__dirname, "client/dist/index.html"));
});

app.use((err, _req, res, _next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body is too large" });
  }

  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

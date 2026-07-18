/**
 * Boot-time checks so secrets and URLs are valid before handling traffic.
 */

function isProduction() {
  return process.env.NODE_ENV === "production";
}

/**
 * Validate CLIENT_URL to avoid open redirects into Stripe success/cancel URLs.
 */
export function getSafeClientUrl() {
  const raw = (process.env.CLIENT_URL || "http://localhost:5173").trim();
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("CLIENT_URL must be a valid absolute URL");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("CLIENT_URL must use http or https");
  }

  if (url.username || url.password) {
    throw new Error("CLIENT_URL must not include credentials");
  }

  if (isProduction() && url.protocol !== "https:" && url.hostname !== "localhost") {
    throw new Error("CLIENT_URL must use https in production");
  }

  return url.origin + (url.pathname.replace(/\/$/, "") || "");
}

export function assertServerEnv() {
  const errors = [];
  const secret = process.env.STRIPE_SECRET_KEY || "";
  const webhook = process.env.STRIPE_WEBHOOK_SECRET || "";

  if (secret && !/^sk_(test|live)_[A-Za-z0-9]+$/.test(secret)) {
    errors.push("STRIPE_SECRET_KEY has an unexpected format");
  }

  if (webhook && !/^whsec_[A-Za-z0-9]+$/.test(webhook)) {
    errors.push("STRIPE_WEBHOOK_SECRET has an unexpected format");
  }

  try {
    getSafeClientUrl();
  } catch (err) {
    errors.push(err.message);
  }

  if (isProduction()) {
    if (!secret) {
      errors.push("STRIPE_SECRET_KEY is required in production");
    }
    if (!webhook) {
      errors.push("STRIPE_WEBHOOK_SECRET is required in production");
    }
    if (!process.env.DATABASE_URL) {
      errors.push("DATABASE_URL is required in production");
    }
  }

  if (errors.length) {
    console.error("Environment security check failed:");
    for (const e of errors) console.error(`  - ${e}`);
    if (isProduction()) {
      process.exit(1);
    }
  }
}

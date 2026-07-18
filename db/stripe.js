import Stripe from "stripe";
import { getSafeClientUrl } from "../middleware/safeEnv.js";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn(
    "STRIPE_SECRET_KEY is not set — Checkout will fail until configured.",
  );
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_missing");

export default stripe;

export function getClientUrl() {
  return getSafeClientUrl();
}

export function isTaxEnabled() {
  return process.env.STRIPE_TAX_ENABLED === "true";
}

export function isInvoiceEnabled() {
  return process.env.STRIPE_INVOICE_ENABLED !== "false";
}

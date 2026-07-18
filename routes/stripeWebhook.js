import { Router } from "express";
import pool from "../db/pool.js";
import stripe from "../db/stripe.js";
import { cleanUuid } from "../middleware/validate.js";

const router = Router();

async function markOrderPaid(session) {
  const orderIdRaw = session.metadata?.orderId;
  const orderId = cleanUuid(orderIdRaw, "orderId");
  if (orderId.error) {
    console.warn("Stripe session missing valid orderId metadata:", session.id);
    return;
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || null;

  await pool.query(
    `UPDATE orders
     SET status = 'paid',
         stripe_session_id = COALESCE(stripe_session_id, $2),
         stripe_payment_intent_id = COALESCE($3, stripe_payment_intent_id)
     WHERE id = $1 AND status = 'pending_payment'`,
    [orderId.value, session.id, paymentIntentId],
  );
}

router.post("/", async (req, res) => {
  const signature = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const allowInsecure =
    process.env.ALLOW_INSECURE_WEBHOOKS === "true" &&
    process.env.NODE_ENV !== "production";

  let event;

  try {
    if (!webhookSecret || !signature) {
      if (!allowInsecure) {
        return res.status(400).json({
          error: "Webhook signature verification required",
        });
      }
      const raw = Buffer.isBuffer(req.body)
        ? req.body.toString("utf8")
        : req.body;
      event = typeof raw === "string" ? JSON.parse(raw) : raw;
      console.warn(
        "Stripe webhook accepted without signature (ALLOW_INSECURE_WEBHOOKS).",
      );
    } else {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        webhookSecret,
      );
    }
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).json({ error: "Invalid webhook signature" });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await markOrderPaid(event.data.object);
        break;
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed": {
        const orderId = cleanUuid(
          event.data.object.metadata?.orderId,
          "orderId",
        );
        if (!orderId.error) {
          await pool.query(
            `UPDATE orders
             SET status = 'cancelled'
             WHERE id = $1 AND status = 'pending_payment'`,
            [orderId.value],
          );
        }
        break;
      }
      default:
        break;
    }

    res.json({ received: true });
  } catch (err) {
    console.error("Webhook handler error:", err);
    res.status(500).json({ error: "Webhook handler failed" });
  }
});

export default router;

import { Router } from "express";
import pool from "../db/pool.js";
import {
  cleanUuid,
  cleanProductId,
  cleanQuantity,
  cleanText,
  cleanEmail,
  firstError,
} from "../middleware/validate.js";
import stripe, {
  getClientUrl,
  isTaxEnabled,
  isInvoiceEnabled,
} from "../db/stripe.js";

const router = Router();

async function getOpenCartBySession(sessionId) {
  const result = await pool.query(
    `SELECT * FROM carts WHERE session_id = $1 AND status = 'open'`,
    [sessionId],
  );
  return result.rows[0] || null;
}

async function ensureCart(sessionId) {
  let cart = await getOpenCartBySession(sessionId);
  if (cart) return cart;

  const created = await pool.query(
    `INSERT INTO carts (session_id, status)
     VALUES ($1, 'open')
     RETURNING *`,
    [sessionId],
  );
  return created.rows[0];
}

async function loadCartPayload(sessionId) {
  const cart = await getOpenCartBySession(sessionId);
  if (!cart) {
    return {
      sessionId,
      status: "open",
      items: [],
      itemCount: 0,
      totalPence: 0,
      total: "£0.00",
    };
  }

  const itemsResult = await pool.query(
    `SELECT
       ci.product_id,
       ci.quantity,
       p.name,
       p.price_pence,
       p.image_src,
       p.image_alt,
       p.category
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.cart_id = $1
     ORDER BY p.name`,
    [cart.id],
  );

  const items = itemsResult.rows.map((row) => ({
    productId: row.product_id,
    name: row.name,
    quantity: row.quantity,
    unitPricePence: row.price_pence,
    unitPrice: `£${(row.price_pence / 100).toFixed(2)}`,
    lineTotalPence: row.price_pence * row.quantity,
    lineTotal: `£${((row.price_pence * row.quantity) / 100).toFixed(2)}`,
    imageSrc: row.image_src,
    imageAlt: row.image_alt,
    category: row.category,
  }));

  const totalPence = items.reduce((sum, item) => sum + item.lineTotalPence, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    sessionId,
    cartId: cart.id,
    status: cart.status,
    items,
    itemCount,
    totalPence,
    total: `£${(totalPence / 100).toFixed(2)}`,
  };
}

function requireSessionId(param) {
  return cleanUuid(param, "sessionId");
}

router.post("/", async (req, res) => {
  try {
    const sessionId = requireSessionId(req.body?.sessionId);
    if (sessionId.error) {
      return res.status(400).json({ error: sessionId.error });
    }

    await ensureCart(sessionId.value);
    const cart = await loadCartPayload(sessionId.value);
    res.status(201).json({ cart });
  } catch (err) {
    console.error("POST /api/cart:", err);
    res.status(500).json({ error: "Could not create cart" });
  }
});

router.get("/:sessionId", async (req, res) => {
  try {
    const sessionId = requireSessionId(req.params.sessionId);
    if (sessionId.error) {
      return res.status(400).json({ error: sessionId.error });
    }

    const cart = await loadCartPayload(sessionId.value);
    res.json({ cart });
  } catch (err) {
    console.error("GET /api/cart/:sessionId:", err);
    res.status(500).json({ error: "Could not load cart" });
  }
});

router.post("/:sessionId/items", async (req, res) => {
  const client = await pool.connect();
  try {
    const sessionId = requireSessionId(req.params.sessionId);
    const productId = cleanProductId(req.body?.productId);
    const quantity = cleanQuantity(req.body?.quantity ?? 1);
    const error = firstError(sessionId, productId, quantity);
    if (error) {
      return res.status(400).json({ error });
    }

    await client.query("BEGIN");
    const cart = await ensureCart(sessionId.value);

    const product = await client.query(
      `SELECT id FROM products WHERE id = $1 AND active = TRUE`,
      [productId.value],
    );
    if (!product.rows[0]) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Product not found" });
    }

    await client.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, product_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 20)`,
      [cart.id, productId.value, quantity.value],
    );

    await client.query(`UPDATE carts SET updated_at = NOW() WHERE id = $1`, [
      cart.id,
    ]);

    await client.query("COMMIT");
    const payload = await loadCartPayload(sessionId.value);
    res.status(201).json({ cart: payload });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("POST /api/cart/:sessionId/items:", err);
    res.status(500).json({ error: "Could not add item to cart" });
  } finally {
    client.release();
  }
});

router.patch("/:sessionId/items/:productId", async (req, res) => {
  try {
    const sessionId = requireSessionId(req.params.sessionId);
    const productId = cleanProductId(req.params.productId);
    const qty = Number(req.body?.quantity);

    if (sessionId.error || productId.error) {
      return res
        .status(400)
        .json({ error: sessionId.error || productId.error });
    }

    if (!Number.isInteger(qty) || qty < 0 || qty > 20) {
      return res
        .status(400)
        .json({ error: "quantity must be an integer between 0 and 20" });
    }

    const cart = await getOpenCartBySession(sessionId.value);
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    if (qty === 0) {
      await pool.query(
        `DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2`,
        [cart.id, productId.value],
      );
    } else {
      const updated = await pool.query(
        `UPDATE cart_items
         SET quantity = $3
         WHERE cart_id = $1 AND product_id = $2
         RETURNING id`,
        [cart.id, productId.value, qty],
      );
      if (!updated.rows[0]) {
        return res.status(404).json({ error: "Cart item not found" });
      }
    }

    await pool.query(`UPDATE carts SET updated_at = NOW() WHERE id = $1`, [
      cart.id,
    ]);

    const payload = await loadCartPayload(sessionId.value);
    res.json({ cart: payload });
  } catch (err) {
    console.error("PATCH /api/cart/:sessionId/items/:productId:", err);
    res.status(500).json({ error: "Could not update cart item" });
  }
});

router.delete("/:sessionId/items/:productId", async (req, res) => {
  try {
    const sessionId = requireSessionId(req.params.sessionId);
    const productId = cleanProductId(req.params.productId);
    const error = firstError(sessionId, productId);
    if (error) {
      return res.status(400).json({ error });
    }

    const cart = await getOpenCartBySession(sessionId.value);
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }

    await pool.query(
      `DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2`,
      [cart.id, productId.value],
    );
    await pool.query(`UPDATE carts SET updated_at = NOW() WHERE id = $1`, [
      cart.id,
    ]);

    const payload = await loadCartPayload(sessionId.value);
    res.json({ cart: payload });
  } catch (err) {
    console.error("DELETE /api/cart/:sessionId/items/:productId:", err);
    res.status(500).json({ error: "Could not remove cart item" });
  }
});

router.post("/:sessionId/checkout", async (req, res) => {
  const client = await pool.connect();
  let committed = false;
  try {
    const sessionId = requireSessionId(req.params.sessionId);
    const name = cleanText(req.body?.name, { max: 100, field: "name" });
    const email = cleanEmail(req.body?.email);
    const shippingAddress = cleanText(req.body?.shippingAddress, {
      max: 500,
      field: "shippingAddress",
    });

    const error = firstError(sessionId, name, email, shippingAddress);
    if (error) {
      return res.status(400).json({ error });
    }

    await client.query("BEGIN");

    const cartResult = await client.query(
      `SELECT * FROM carts WHERE session_id = $1 AND status = 'open' FOR UPDATE`,
      [sessionId.value],
    );
    const cart = cartResult.rows[0];
    if (!cart) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Open cart not found" });
    }

    const itemsResult = await client.query(
      `SELECT ci.product_id, ci.quantity, p.name, p.price_pence
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1`,
      [cart.id],
    );

    if (itemsResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Cart is empty" });
    }

    const totalPence = itemsResult.rows.reduce(
      (sum, row) => sum + row.price_pence * row.quantity,
      0,
    );

    const orderResult = await client.query(
      `INSERT INTO orders
        (cart_id, customer_name, customer_email, shipping_address, total_pence, status)
       VALUES ($1, $2, $3, $4, $5, 'pending_payment')
       RETURNING id, status, total_pence, created_at`,
      [
        cart.id,
        name.value,
        email.value,
        shippingAddress.value,
        totalPence,
      ],
    );

    const order = orderResult.rows[0];

    for (const item of itemsResult.rows) {
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id, product_name, unit_price_pence, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          order.id,
          item.product_id,
          item.name,
          item.price_pence,
          item.quantity,
        ],
      );
    }

    await client.query(
      `UPDATE carts SET status = 'checked_out', updated_at = NOW() WHERE id = $1`,
      [cart.id],
    );
    await client.query(`DELETE FROM cart_items WHERE cart_id = $1`, [cart.id]);

    await client.query("COMMIT");
    committed = true;

    const clientUrl = getClientUrl();
    const sessionConfig = {
      mode: "payment",
      customer_email: email.value,
      client_reference_id: order.id,
      metadata: {
        orderId: order.id,
      },
      line_items: itemsResult.rows.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: item.price_pence,
          product_data: {
            name: item.name,
          },
        },
      })),
      success_url: `${clientUrl}/cart?checkout=success&order_id=${order.id}`,
      cancel_url: `${clientUrl}/cart?checkout=cancelled&order_id=${order.id}`,
      shipping_address_collection: {
        allowed_countries: ["GB", "IE", "US", "CA", "AU", "NZ"],
      },
    };

    if (isTaxEnabled()) {
      sessionConfig.automatic_tax = { enabled: true };
      sessionConfig.customer_update = { address: "auto" };
    }

    if (isInvoiceEnabled()) {
      sessionConfig.invoice_creation = { enabled: true };
    }

    const stripeSession = await stripe.checkout.sessions.create(sessionConfig);

    await pool.query(
      `UPDATE orders SET stripe_session_id = $2 WHERE id = $1`,
      [order.id, stripeSession.id],
    );

    res.status(201).json({
      order: {
        id: order.id,
        status: order.status,
        totalPence: order.total_pence,
        total: `£${(order.total_pence / 100).toFixed(2)}`,
        createdAt: order.created_at,
      },
      checkoutUrl: stripeSession.url,
    });
  } catch (err) {
    if (!committed) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // ignore rollback errors
      }
    }
    console.error("POST /api/cart/:sessionId/checkout:", err);
    // Never echo Stripe/provider internals to the client
    res.status(500).json({ error: "Could not complete checkout" });
  } finally {
    client.release();
  }
});

export default router;

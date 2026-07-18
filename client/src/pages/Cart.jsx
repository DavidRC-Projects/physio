import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Hero from "../components/Hero";
import { useCart } from "../context/CartContext";

function Cart() {
  const { cart, loading, updateQuantity, removeItem, checkout } = useCart();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const checkoutState = searchParams.get("checkout");
    const orderId = searchParams.get("order_id");

    if (checkoutState === "success") {
      setStatus(
        orderId
          ? `Payment received. Thank you — order ${orderId} is being confirmed.`
          : "Payment received. Thank you for your order.",
      );
    } else if (checkoutState === "cancelled") {
      setError(
        "Payment was cancelled. Your cart was cleared for this checkout attempt — add items again if you still want to buy.",
      );
    }
  }, [searchParams]);

  async function handleCheckout(event) {
    event.preventDefault();
    setError("");
    setStatus("");
    setSubmitting(true);

    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const result = await checkout({
        name: data.get("name"),
        email: data.get("email"),
        shippingAddress: data.get("shippingAddress"),
      });
      setStatus("Redirecting to secure Stripe Checkout…");
      window.location.href = result.checkoutUrl;
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <Hero
        eyebrow="Checkout"
        title="Your Cart"
        features={["Stripe Checkout", "GBP payments", "Order saved securely"]}
        imageSrc="/images/shop/desk-guide.jpg"
        imageAlt="Checkout and order summary"
      />

      <section className="content-page">
        <div className="cart-layout">
          <div className="cart-panel">
            <h2>Items</h2>
            {loading && <p>Loading cart…</p>}
            {!loading && cart.items.length === 0 && (
              <p>
                Your cart is empty.{" "}
                <Link to="/shop" className="text-link text-link--strong">
                  Browse the shop
                </Link>
              </p>
            )}

            <ul className="cart-items">
              {cart.items.map((item) => (
                <li key={item.productId} className="cart-item">
                  <img src={item.imageSrc} alt={item.imageAlt} />
                  <div className="cart-item__details">
                    <h3>{item.name}</h3>
                    <p>{item.unitPrice} each</p>
                    <div className="cart-item__controls">
                      <label>
                        Qty
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(event) =>
                            updateQuantity(
                              item.productId,
                              Number(event.target.value) || 1,
                            ).catch((err) => setError(err.message))
                          }
                        />
                      </label>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() =>
                          removeItem(item.productId).catch((err) =>
                            setError(err.message),
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="cart-item__total">{item.lineTotal}</p>
                </li>
              ))}
            </ul>

            {cart.items.length > 0 && (
              <p className="cart-total">
                <strong>Total:</strong> {cart.total}
              </p>
            )}
          </div>

          <form className="contact-form" onSubmit={handleCheckout}>
            <h2>Checkout details</h2>
            <p className="fine-print">
              You’ll be redirected to Stripe to pay securely. Test card:{" "}
              <code>4242 4242 4242 4242</code>.
            </p>
            <label>
              Name
              <input type="text" name="name" required autoComplete="name" />
            </label>
            <label>
              Email
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label>
              Shipping address
              <textarea name="shippingAddress" rows="3" required />
            </label>
            {error && <p className="form-error">{error}</p>}
            {status && <p className="form-success">{status}</p>}
            <button
              type="submit"
              className="btn-book btn-book--inline"
              disabled={submitting || cart.items.length === 0}
            >
              {submitting ? "Redirecting…" : "Pay with Stripe"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

export default Cart;

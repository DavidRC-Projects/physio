import { createContext, useContext, useEffect, useState } from "react";
import { getCartSessionId, resetCartSessionId } from "../lib/cartSession";

const CartContext = createContext(null);

const emptyCart = {
  sessionId: null,
  items: [],
  itemCount: 0,
  totalPence: 0,
  total: "£0.00",
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refreshCart(sessionId = getCartSessionId()) {
    const res = await fetch(`/api/cart/${sessionId}`);
    if (!res.ok) {
      throw new Error("Could not load cart");
    }
    const data = await res.json();
    setCart(data.cart);
    return data.cart;
  }

  useEffect(() => {
    refreshCart()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function addItem(productId, quantity = 1) {
    setError("");
    const sessionId = getCartSessionId();
    const res = await fetch(`/api/cart/${sessionId}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Could not add item");
    }
    setCart(data.cart);
    return data.cart;
  }

  async function updateQuantity(productId, quantity) {
    setError("");
    const sessionId = getCartSessionId();
    const res = await fetch(`/api/cart/${sessionId}/items/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Could not update item");
    }
    setCart(data.cart);
    return data.cart;
  }

  async function removeItem(productId) {
    setError("");
    const sessionId = getCartSessionId();
    const res = await fetch(`/api/cart/${sessionId}/items/${productId}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Could not remove item");
    }
    setCart(data.cart);
    return data.cart;
  }

  async function checkout({ name, email, shippingAddress }) {
    setError("");
    const sessionId = getCartSessionId();
    const res = await fetch(`/api/cart/${sessionId}/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, shippingAddress }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Checkout failed");
    }

    if (!data.checkoutUrl) {
      throw new Error("Stripe checkout URL was not returned");
    }

    const newSession = resetCartSessionId();
    setCart({ ...emptyCart, sessionId: newSession });
    return data;
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        addItem,
        updateQuantity,
        removeItem,
        checkout,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

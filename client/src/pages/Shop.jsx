import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import { useCart } from "../context/CartContext";

function Shop() {
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Could not load products");
        return res.json();
      })
      .then((data) => setProducts(data.products))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(productId, productName) {
    try {
      setMessage("");
      await addItem(productId, 1);
      setMessage(`${productName} added to cart.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Hero
        eyebrow="Shop"
        title="Tools for Desk Health"
        features={["Ergonomics", "Recovery", "Movement & habits"]}
        imageSrc="/images/hero.jpg"
        imageAlt="Calm workspace products for healthier desk habits"
      />

      <section className="shop">
        <div className="shop__intro">
          <p>
            Curated desk-health and recovery products for Cloud Physio. Add items
            to your cart and checkout — orders are saved to the database
            (payment provider can be added next).
          </p>
          <p>
            <Link to="/cart" className="text-link text-link--strong">
              View cart
            </Link>
          </p>
          {message && <p className="form-success">{message}</p>}
          {error && <p className="form-error">{error}</p>}
          {loading && <p>Loading products…</p>}
        </div>

        <div className="shop__grid">
          {products.map((product) => (
            <article key={product.id} className="product-card">
              <div className="product-card__media">
                <img src={product.imageSrc} alt={product.imageAlt} />
                {product.badge && (
                  <span className="product-card__badge">{product.badge}</span>
                )}
              </div>
              <div className="product-card__body">
                <p className="product-card__category">{product.category}</p>
                <h2 className="product-card__title">{product.name}</h2>
                <p className="product-card__description">{product.description}</p>
                <div className="product-card__footer">
                  <p className="product-card__price">{product.price}</p>
                  <button
                    type="button"
                    className="btn-book btn-book--inline product-card__button"
                    onClick={() => handleAdd(product.id, product.name)}
                  >
                    Add to cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default Shop;

import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart } = useCart();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="site-header__brand">
        <Link to="/" className="site-logo" onClick={closeMenu}>
          Cloud Physio
        </Link>
      </div>

      <div className="site-header__actions">
        <Link to="/cart" className="cart-link" onClick={closeMenu}>
          Cart
          {cart.itemCount > 0 && (
            <span className="cart-link__count">{cart.itemCount}</span>
          )}
        </Link>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="menu-toggle__bar" />
          <span className="menu-toggle__bar" />
          <span className="menu-toggle__bar" />
          <span className="visually-hidden">Menu</span>
        </button>
        <Link to="/book" className="btn-book">
          Book 30 min
        </Link>
      </div>

      <nav
        id="site-menu"
        className={`site-menu${menuOpen ? " site-menu--open" : ""}`}
        aria-label="Main navigation"
      >
        <ul>
          <li>
            <NavLink to="/" end onClick={closeMenu}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" onClick={closeMenu}>
              About
            </NavLink>
          </li>
          <li>
            <NavLink to="/blog" onClick={closeMenu}>
              Blog
            </NavLink>
          </li>
          <li>
            <NavLink to="/shop" onClick={closeMenu}>
              Shop
            </NavLink>
          </li>
          <li>
            <NavLink to="/cart" onClick={closeMenu}>
              Cart
            </NavLink>
          </li>
          <li>
            <NavLink to="/workplaces" onClick={closeMenu}>
              Workplaces
            </NavLink>
          </li>
          <li>
            <NavLink to="/book" onClick={closeMenu}>
              Book
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export default Header;

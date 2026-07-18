import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__logo">Cloud Physio</p>
          <p className="site-footer__tagline">
            Physiotherapy insight and life coaching for work stress, ergonomics,
            and everyday movement.
          </p>
        </div>

        <div>
          <h2 className="site-footer__heading">Explore</h2>
          <ul className="site-footer__links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/blog">Blog</Link>
            </li>
            <li>
              <Link to="/shop">Shop</Link>
            </li>
            <li>
              <Link to="/cart">Cart</Link>
            </li>
            <li>
              <Link to="/workplaces">Workplaces</Link>
            </li>
            <li>
              <Link to="/book">Book</Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="site-footer__heading">Contact</h2>
          <ul className="site-footer__links">
            <li>
              <a href="mailto:hello@cloudphysio.example">
                hello@cloudphysio.example
              </a>
            </li>
            <li>30-minute online consultations</li>
          </ul>
        </div>
      </div>
      <div className="site-footer__bottom">
        <p>Copyright 2026 Cloud Physio</p>
      </div>
    </footer>
  );
}

export default Footer;

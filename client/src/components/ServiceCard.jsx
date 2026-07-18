import { Link } from "react-router-dom";

function ServiceCard({ imageSrc, imageAlt, label, title, details, price }) {
  return (
    <article className="service-card">
      <div className="service-card__media">
        <img src={imageSrc} alt={imageAlt} />
        <span className="service-card__label">{label}</span>
      </div>
      <div className="service-card__body">
        <h2 className="service-card__title">{title}</h2>
        <p className="service-card__details">{details}</p>
        <div className="service-card__actions">
          <Link to="/about" className="text-link">
            View details
          </Link>
          <Link to="/book" className="text-link text-link--strong">
            Book 30 min
          </Link>
        </div>
        {price && <p className="service-card__price">From {price}</p>}
      </div>
    </article>
  );
}

export default ServiceCard;

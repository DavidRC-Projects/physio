function Hero({
  eyebrow = "Cloud Physio",
  title,
  features = [],
  imageSrc,
  imageAlt,
}) {
  return (
    <section className="hero" aria-label={title}>
      <div className="hero__media">
        <img src={imageSrc} alt={imageAlt} className="hero__image" />
        <div className="hero__overlay" />
      </div>
      <div className="hero__content">
        <p className="hero__eyebrow">{eyebrow}</p>
        <h1 className="hero__title">{title}</h1>
        <div className="hero__rule" aria-hidden="true" />
        {features.length > 0 && (
          <ul className="hero__features">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default Hero;

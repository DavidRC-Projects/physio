import { Link } from "react-router-dom";
import Hero from "../components/Hero";

function Workplaces() {
  return (
    <>
      <Hero
        eyebrow="For teams & employers"
        title="Workplace Support"
        features={[
          "Consultations available now",
          "Workshops coming soon",
          "Desk health resources",
        ]}
        imageSrc="/images/postop.jpg"
        imageAlt="Team wellbeing and workplace health education"
      />

      <section className="content-page">
        <div className="content-page__grid">
          <div className="content-page__copy">
            <h2>Available now</h2>
            <p>
              For individuals and teams, Cloud Physio currently focuses on
              focused <strong>30-minute online consultations</strong> covering
              desk ergonomics, work stress, and practical movement habits. No
              group video workshop is required.
            </p>
            <ul className="plain-list">
              <li>One-to-one 30-minute video consultations</li>
              <li>Clear actions staff can use the same week</li>
              <li>Blog and shop resources for ongoing support</li>
            </ul>
            <Link to="/book" className="btn-book btn-book--inline">
              Book a consultation
            </Link>

            <div className="coming-soon-panel">
              <p className="coming-soon-panel__label">Coming soon</p>
              <h3>Workplace workshops</h3>
              <p>
                Live team workshops on ergonomics and stress recovery are planned
                for a future release. If you would like early access for your
                organisation, get in touch when you book or email us directly.
              </p>
            </div>
          </div>
          <div className="content-page__media">
            <img
              src="/images/sports.jpg"
              alt="Professionals learning movement and recovery habits"
            />
          </div>
        </div>
      </section>
    </>
  );
}

export default Workplaces;

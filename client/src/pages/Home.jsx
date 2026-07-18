import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import ServiceCard from "../components/ServiceCard";
import { posts } from "../data/posts";

const pillars = [
  {
    imageSrc: "/images/manual.jpg",
    imageAlt: "Workspace and posture support",
    label: "Ergonomics",
    title: "Desk & Setup",
    details: "Screen height · chair and arm support · home-office tweaks that stick",
    price: null,
  },
  {
    imageSrc: "/images/back-neck.jpg",
    imageAlt: "Calm movement and breathing space",
    label: "Stress",
    title: "Work Stress Reset",
    details: "Tension habits · boundaries · recovery so your body can leave alert mode",
    price: null,
  },
  {
    imageSrc: "/images/sports.jpg",
    imageAlt: "Simple movement for office bodies",
    label: "Movement",
    title: "Move Through the Day",
    details: "Micro-breaks · mobility · simple strength for desk-based bodies",
    price: null,
  },
];

const steps = [
  {
    title: "Notice the pattern",
    text: "Neck, shoulders, jaw, sleep, and stress often rise together at work.",
  },
  {
    title: "Change the setup",
    text: "Small ergonomic fixes reduce strain without buying every gadget.",
  },
  {
    title: "Reset the nervous system",
    text: "Coaching habits help you recover between meetings and deadlines.",
  },
  {
    title: "Keep it simple",
    text: "Clear actions you can repeat — not a complicated treatment plan.",
  },
];

function Home() {
  const featuredPost = posts[0];

  return (
    <>
      <Hero
        eyebrow="Physiotherapy + Life Coaching"
        title="Feel Better at Work"
        features={[
          "Stress & ergonomics",
          "Evidence-informed advice",
          "30-minute consultations",
        ]}
        imageSrc="/images/hero.jpg"
        imageAlt="Calm professional setting for work wellbeing"
      />

      <section className="welcome">
        <div className="welcome__inner">
          <h2 className="welcome__title">Cloud Physio</h2>
          <h3 className="welcome__subtitle">
            Holistic support for desk stress, posture, and mental load
          </h3>
          <div className="welcome__copy">
            <p>
              Cloud Physio helps desk-based professionals reduce work-related
              tension through ergonomics, movement, and practical coaching. You
              get physiotherapy insight without needing a full clinic treatment
              pathway — plus life-coaching tools for stress, habits, and
              boundaries.
            </p>
            <p>
              Start with free articles, or book a focused 30-minute consultation
              to map your desk setup, stress patterns, and next steps.
            </p>
          </div>
          <div className="hero-cta-row">
            <Link to="/book" className="btn-book btn-book--inline">
              Book 30 minutes
            </Link>
            <Link to="/blog" className="text-link text-link--strong">
              Read the blog
            </Link>
          </div>
        </div>
      </section>

      <section className="services" aria-label="How Cloud Physio helps">
        <div className="section-intro">
          <p className="section-intro__eyebrow">Three pillars</p>
          <h2 className="section-intro__title">Built for modern work life</h2>
        </div>
        <div className="services__grid services__grid--three">
          {pillars.map((item) => (
            <ServiceCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="experiences">
        <div className="experiences__inner">
          <p className="experiences__eyebrow">How it works</p>
          <h2 className="experiences__title">
            Clear support for body and mind at work
          </h2>
          <ul className="experiences__grid">
            {steps.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
          <Link to="/shop" className="btn-secondary">
            Browse the shop
          </Link>
        </div>
      </section>

      {featuredPost && (
        <section className="featured-blog">
          <div className="featured-blog__inner">
            <p className="section-intro__eyebrow">From the journal</p>
            <h2 className="welcome__title">{featuredPost.title}</h2>
            <p className="featured-blog__excerpt">{featuredPost.excerpt}</p>
            <Link
              to={`/blog/${featuredPost.slug}`}
              className="btn-book btn-book--inline"
            >
              Read with references
            </Link>
          </div>
        </section>
      )}
    </>
  );
}

export default Home;

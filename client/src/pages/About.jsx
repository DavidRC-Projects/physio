import { Link } from "react-router-dom";
import Hero from "../components/Hero";

function About() {
  return (
    <>
      <Hero
        eyebrow="About Cloud Physio"
        title="Physio Insight. Coaching Clarity."
        features={["HCPC physiotherapist", "Life coaching", "Work wellbeing"]}
        imageSrc="/images/about.jpg"
        imageAlt="Professional ready to support workplace wellbeing"
      />

      <section className="content-page">
        <div className="content-page__grid">
          <div className="content-page__media">
            <img
              src="/images/manual.jpg"
              alt="Supportive conversation about work stress and movement"
            />
          </div>
          <div className="content-page__copy">
            <h2>Who this is for</h2>
            <p>
              Cloud Physio is for people who want to feel better at work —
              especially if desk hours leave you tense, tired, or mentally
              overloaded. The approach blends physiotherapy knowledge with life
              coaching, so we look at both your body and your daily habits.
            </p>
            <p>
              Sessions are educational and practical. They are not a substitute
              for hands-on clinical assessment when you need one. If your
              symptoms need local physiotherapy treatment, we can help you think
              through next steps.
            </p>
            <h2>What I focus on</h2>
            <ul className="plain-list">
              <li>Ergonomics for office and home setups</li>
              <li>Stress patterns that keep muscles “switched on”</li>
              <li>Simple movement you can repeat between meetings</li>
              <li>Boundaries and recovery for sustainable workdays</li>
            </ul>
            <Link to="/book" className="btn-book btn-book--inline">
              Book a 30-minute consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default About;

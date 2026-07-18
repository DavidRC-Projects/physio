import { useState } from "react";
import Hero from "../components/Hero";

const TIME_SLOTS = Array.from({ length: 25 }, (_, index) => {
  const totalMinutes = 8 * 60 + index * 30;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
});

function Book() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("");
    setError("");
    setSubmitting(true);

    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          topic: data.get("topic"),
          preferredDate: data.get("preferredDate"),
          preferredTime: data.get("preferredTime"),
          message: data.get("message"),
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || "Booking failed");
      }

      setStatus(
        `Booking saved. Reference: ${payload.booking.id} (${payload.booking.status}).`,
      );
      form.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Hero
        eyebrow="Book online"
        title="30-Minute Consultation"
        features={[
          "Ergonomics & stress",
          "Practical next steps",
          "Online by video call",
        ]}
        imageSrc="/images/home-visit.jpg"
        imageAlt="Calm space for an online wellbeing consultation"
      />

      <section className="content-page">
        <div className="content-page__grid content-page__grid--contact">
          <div className="content-page__copy">
            <h2>What you get in 30 minutes</h2>
            <ul className="plain-list">
              <li>A focused look at your desk setup and workday pattern</li>
              <li>Stress and tension habits that may be feeding symptoms</li>
              <li>Two or three clear actions you can start the same week</li>
              <li>Guidance on when hands-on physiotherapy is a better fit</li>
            </ul>
            <p>
              <strong>Format:</strong> online video call ·{" "}
              <strong>Length:</strong> 30 minutes ·{" "}
              <strong>Fee:</strong> £45 (update this when ready)
            </p>
            <p className="fine-print">
              Educational coaching and physiotherapy-informed advice. Not a full
              clinical assessment or treatment course.
            </p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <h2>Request a time</h2>
            <label>
              Name
              <input type="text" name="name" required autoComplete="name" />
            </label>
            <label>
              Email
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label>
              Topic
              <select name="topic" required defaultValue="">
                <option value="" disabled>
                  Choose one
                </option>
                <option value="Desk ergonomics">Desk ergonomics</option>
                <option value="Work stress and tension">
                  Work stress and tension
                </option>
                <option value="Movement habits">Movement habits</option>
                <option value="Mixed / not sure">Mixed / not sure</option>
              </select>
            </label>
            <label>
              Preferred date
              <input type="date" name="preferredDate" required />
            </label>
            <label>
              Preferred time
              <select name="preferredTime" required defaultValue="">
                <option value="" disabled>
                  Choose a time
                </option>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Anything useful to know
              <textarea name="message" rows="4" />
            </label>
            {error && <p className="form-error">{error}</p>}
            {status && <p className="form-success">{status}</p>}
            <button
              type="submit"
              className="btn-book btn-book--inline"
              disabled={submitting}
            >
              {submitting ? "Saving…" : "Request consultation"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

export default Book;

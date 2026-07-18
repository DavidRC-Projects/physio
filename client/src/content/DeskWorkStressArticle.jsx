import { Link } from "react-router-dom";

function DeskWorkStressArticle() {
  return (
    <article className="blog-article">
      <p>
        If you finish the day with a tight neck, heavy shoulders, or a tired
        mind, you are not imagining it. Desk work asks your body to stay still
        for long stretches, while your brain stays “on.” Research helps explain
        why that mix feels hard — and what is worth changing first.
      </p>

      <h2>What the research says about computer work</h2>
      <p>
        A systematic review of studies on computer work and neck or upper-limb
        problems found <strong>limited evidence</strong> that computer work and
        mouse use are linked to some clinical diagnoses, such as tension neck
        syndrome and certain forearm or wrist tendon problems.[1] The authors
        were careful: the evidence was not strong across every diagnosis, and
        more high-quality studies are still needed.
      </p>
      <p>
        In plain terms: sitting at a screen does not guarantee injury. But for
        some people, especially with longer mouse or keyboard time, the risk of
        neck and arm symptoms rises. That matches what many people feel after
        long days at a laptop.
      </p>

      <h2>Stress is part of the picture, not a side issue</h2>
      <p>
        Pain is not only about chairs and monitors. A major review of
        psychological risk factors found that stress, distress, and related
        mental load are important contributors to back and neck pain.[2]
      </p>
      <p>
        So if deadlines, emails, or worry keep your shoulders up by your ears,
        that matters. Your nervous system and your muscles talk to each other.
        Helping stress can support physical comfort — and helping your body can
        make stress feel more manageable.
      </p>

      <h2>Do ergonomic changes help?</h2>
      <p>
        A Cochrane review looked at ergonomic workplace design and training for
        preventing upper-limb and neck problems. Results were mixed: some
        approaches showed little clear benefit in the studies available, and the
        overall certainty of evidence was often low.[3]
      </p>
      <p>
        That does not mean setup is pointless. It means{" "}
        <strong>a perfect chair alone rarely fixes everything</strong>. Good
        ergonomics works best as part of a wider plan: movement breaks, workload
        habits, and stress recovery — not as a one-off gadget purchase.
      </p>

      <h2>Breaks matter more than people think</h2>
      <p>
        A field study of data-entry workers found that adding short extra breaks
        through the day (about five minutes in hours that otherwise had no
        break) reduced musculoskeletal discomfort and eyestrain, without reducing
        work performance.[4] You do not need a long gym session. Brief pauses to
        stand, look away from the screen, and reset your shoulders can help.
      </p>

      <h2>A simple plan you can start this week</h2>
      <ol>
        <li>
          <strong>Raise the screen.</strong> Aim for the top of the display near
          eye level so your neck is not bent down for hours.
        </li>
        <li>
          <strong>Support your forearms.</strong> Keep shoulders soft; avoid
          reaching forward to a keyboard or mouse that sits too far away.
        </li>
        <li>
          <strong>Take a short break each hour.</strong> Stand, roll your
          shoulders, and look at something in the distance.
        </li>
        <li>
          <strong>Notice stress early.</strong> Jaw clenched? Breath shallow?
          That is a cue to pause before tension builds.
        </li>
        <li>
          <strong>Protect finish time.</strong> A clear end to the workday helps
          your body leave “alert mode.”
        </li>
      </ol>

      <h2>When to get personal support</h2>
      <p>
        Use self-help first for mild, familiar desk tension. Book a conversation
        if pain is lasting, spreading, waking you at night, or linked to low
        mood and overwhelm. At Cloud Physio, 30-minute consultations blend
        physiotherapy insight with practical coaching for work stress and
        ergonomics — education and planning, not a full clinical treatment
        course.
      </p>
      <p>
        <Link to="/book" className="text-link text-link--strong">
          Book a 30-minute consultation
        </Link>
      </p>

      <p className="blog-disclaimer">
        This article is general education. It is not a diagnosis or personal
        medical advice. Seek urgent or GP care for severe, unexplained, or
        rapidly worsening symptoms.
      </p>

      <section className="blog-references" aria-label="References">
        <h2>References</h2>
        <ol>
          <li>
            Wærsted M, Hanvold TN, Veiersted KB. Computer work and
            musculoskeletal disorders of the neck and upper extremity: a
            systematic review.{" "}
            <em>BMC Musculoskeletal Disorders</em>. 2010;11:79.{" "}
            <a
              href="https://doi.org/10.1186/1471-2474-11-79"
              target="_blank"
              rel="noreferrer"
            >
              https://doi.org/10.1186/1471-2474-11-79
            </a>
          </li>
          <li>
            Linton SJ. A review of psychological risk factors in back and neck
            pain. <em>Spine</em>. 2000;25(9):1148-1156.{" "}
            <a
              href="https://doi.org/10.1097/00007632-200005010-00017"
              target="_blank"
              rel="noreferrer"
            >
              https://doi.org/10.1097/00007632-200005010-00017
            </a>
          </li>
          <li>
            Hoe VC, Urquhart DM, Kelsall HL, Zamri EN, Sim MR. Ergonomic
            interventions for preventing work-related musculoskeletal disorders
            of the upper limb and neck among office workers.{" "}
            <em>Cochrane Database of Systematic Reviews</em>. 2018;(10):CD008570.{" "}
            <a
              href="https://doi.org/10.1002/14651858.CD008570.pub3"
              target="_blank"
              rel="noreferrer"
            >
              https://doi.org/10.1002/14651858.CD008570.pub3
            </a>
          </li>
          <li>
            Galinsky TL, Swanson NG, Sauter SL, Hurrell JJ, Schleifer LM. A
            field study of supplementary rest breaks for data-entry operators.{" "}
            <em>Ergonomics</em>. 2000;43(5):622-638.{" "}
            <a
              href="https://doi.org/10.1080/001401300184297"
              target="_blank"
              rel="noreferrer"
            >
              https://doi.org/10.1080/001401300184297
            </a>
          </li>
        </ol>
      </section>
    </article>
  );
}

export default DeskWorkStressArticle;

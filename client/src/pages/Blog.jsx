import { Link } from "react-router-dom";
import { posts } from "../data/posts";
import Hero from "../components/Hero";

function Blog() {
  return (
    <>
      <Hero
        eyebrow="Cloud Physio Journal"
        title="Evidence & Everyday Advice"
        features={["Ergonomics", "Stress", "Movement at work"]}
        imageSrc="/images/back-neck.jpg"
        imageAlt="Person stretching to ease desk-related tension"
      />

      <section className="blog-list">
        <div className="blog-list__inner">
          {posts.map((post) => (
            <article key={post.slug} className="blog-card">
              <p className="blog-card__meta">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span aria-hidden="true"> · </span>
                {post.readingTime}
              </p>
              <h2 className="blog-card__title">
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="blog-card__excerpt">{post.excerpt}</p>
              <ul className="blog-card__tags">
                {post.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <Link to={`/blog/${post.slug}`} className="text-link text-link--strong">
                Read article
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default Blog;

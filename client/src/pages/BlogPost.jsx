import { Link, useParams } from "react-router-dom";
import { getPostBySlug } from "../data/posts";
import DeskWorkStressArticle from "../content/DeskWorkStressArticle";
import PetsStressActivityArticle from "../content/PetsStressActivityArticle";

const articleBySlug = {
  "desk-work-stress-and-tension": DeskWorkStressArticle,
  "pets-stress-and-staying-active": PetsStressActivityArticle,
};

function BlogPost() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);
  const Article = articleBySlug[slug];

  if (!post || !Article) {
    return (
      <section className="content-page">
        <div className="welcome__inner">
          <h1>Article not found</h1>
          <p>
            <Link to="/blog" className="text-link text-link--strong">
              Back to the blog
            </Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="blog-post">
      <div className="blog-post__inner">
        <p className="blog-post__eyebrow">
          <Link to="/blog">Blog</Link>
        </p>
        <h1 className="blog-post__title">{post.title}</h1>
        <p className="blog-post__meta">
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
          <span aria-hidden="true"> · </span>
          {post.readingTime}
        </p>
        <Article />
      </div>
    </section>
  );
}

export default BlogPost;

import { Link, useParams } from 'react-router-dom';
import { blogByDate, findBlogPost, readMinutes, type BlogBlock } from '../data/blogPosts';
import { formatPressDate } from '../data/pressReleases';
import { contact } from '../data/contact';
import { BlogCard } from '../components/blog/BlogCard';
import { PageBackArrow } from '../components/PageBackArrow';
import { KeepTogether } from '../components/blog/KeepTogether';
import { ArrowRight } from '../components/home/AuReveal';
import '../styles/press.css';
import '../styles/listing.css';
import '../styles/blog.css';

/** How many other articles to suggest under an article. */
const MORE_ARTICLES = 3;

function Block({ block }: { block: BlogBlock }) {
  if (block.type === 'h2') return <h2>{block.text}</h2>;
  if (block.type === 'list') {
    return (
      <ul>
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  return <p>{block.text}</p>;
}

function Breadcrumbs() {
  return (
    <div className="au-ph-top au-article-top">
      <PageBackArrow fallback="/blogs" />
      <nav className="au-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/blogs">Blog</Link>
      </nav>
    </div>
  );
}

/**
 * /blogs/<slug>: one article in a comfortable reading column (category,
 * title, date and reading time, a modest photo, the text), a short contact
 * strip, then more articles.
 */
export function BlogPostPage() {
  const { slug } = useParams();
  const post = findBlogPost(slug);

  if (!post) {
    return (
      <main className="au-page au-listing au-article">
        <div className="au-wrap">
          <div className="au-article-col">
            <Breadcrumbs />
            <h1 className="au-article-h1">This article could not be found.</h1>
            <Link className="au-text-link" to="/blogs">
              See all articles <ArrowRight />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const more = blogByDate.filter((other) => other.slug !== post.slug).slice(0, MORE_ARTICLES);

  return (
    <main className="au-page au-listing au-article">
      <div className="au-wrap">
        <article className="au-article-col">
          <Breadcrumbs />
          <p className="au-article-cat">{post.category}</p>
          <h1 className="au-article-h1">
            <KeepTogether text={post.title} />
          </h1>
          <p className="au-bl-meta au-article-meta">
            <time dateTime={post.date}>{formatPressDate(post.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{readMinutes(post)} min read</span>
            <span aria-hidden="true">·</span>
            <span>Divine Vision Editorial</span>
          </p>

          <figure className="au-article-media">
            <img src={post.image} alt={post.imageAlt} decoding="async" />
          </figure>

          <div className="au-prose">
            {post.body.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </div>

          <aside className="au-press-contact au-article-cta">
            <p>
              <strong>Have a question about buying a plot?</strong>
              <span>Our team can walk you through approvals, pricing and site visits.</span>
            </p>
            <a className="au-btn au-btn-line" href={contact.phoneHref}>
              Call {contact.phone}
            </a>
          </aside>
        </article>

        {more.length > 0 && (
          <section className="au-article-more" aria-labelledby="more-articles">
            <div className="au-article-more-head">
              <h2 id="more-articles">
                More from the <em>blog.</em>
              </h2>
              <Link className="au-text-link" to="/blogs">
                All articles <ArrowRight />
              </Link>
            </div>
            <ol className="au-bl-grid">
              {more.map((other) => (
                <BlogCard key={other.slug} post={other} />
              ))}
            </ol>
          </section>
        )}
      </div>
    </main>
  );
}

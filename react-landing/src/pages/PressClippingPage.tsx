import { Link, useParams } from 'react-router-dom';
import { findClipping, pressWhen } from '../data/pressReleases';
import { PageBackArrow } from '../components/PageBackArrow';
import { MediaEnquiries } from '../components/home/PressSection';
import { ArrowRight } from '../components/home/AuReveal';
import '../styles/press.css';
import '../styles/listing.css';
import '../styles/blog.css';

function Breadcrumbs() {
  return (
    <div className="au-ph-top au-article-top">
      <PageBackArrow fallback="/newsroom" />
      <nav className="au-crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/newsroom">Public Relation</Link>
      </nav>
    </div>
  );
}

/**
 * /newsroom/<id>: one print clipping (coverage with no web address): the
 * publication, headline and month, the clipping itself, then its text.
 */
export function PressClippingPage() {
  const { id } = useParams();
  const item = findClipping(id);

  if (!item?.clipping) {
    return (
      <main className="au-page au-listing au-article">
        <div className="au-wrap">
          <div className="au-article-col">
            <Breadcrumbs />
            <h1 className="au-article-h1">This clipping could not be found.</h1>
            <Link className="au-text-link" to="/newsroom">
              See all coverage <ArrowRight />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const { clipping } = item;

  return (
    <main className="au-page au-listing au-article">
      <div className="au-wrap">
        <article className="au-article-col">
          <Breadcrumbs />
          <p className="au-article-cat">{item.source}</p>
          <h1 className="au-article-h1">{item.headline}</h1>
          <p className="au-bl-meta au-article-meta">
            <span>{item.kind}</span>
            <span aria-hidden="true">·</span>
            <span>Print</span>
            <span aria-hidden="true">·</span>
            <time dateTime={item.date}>{pressWhen(item)}</time>
          </p>

          <figure className="au-article-media au-clip-media">
            {/* With a separate scan, `image` is the clear card: shown full width. */}
            <img
              src={item.image}
              alt={item.imageAlt}
              decoding="async"
              style={{ maxWidth: clipping.scan ? undefined : clipping.maxWidth }}
            />
          </figure>

          <section className="au-prose" aria-label="Text of the clipping">
            {clipping.standfirst && <p className="au-clip-standfirst">{clipping.standfirst}</p>}
            {clipping.byline && <p className="au-clip-byline">{clipping.byline}</p>}
            {clipping.excerpt && (
              <p className="au-clip-note">Excerpt: the passage of the story featuring Divine Vision Infratech.</p>
            )}
            {clipping.paragraphs.map((text, index) =>
              // A short line on its own is a crosshead from the page.
              text.length < 40 ? <h2 key={index}>{text}</h2> : <p key={index}>{text}</p>,
            )}
          </section>

          {clipping.scan && (
            <figure className="au-clip-original">
              <figcaption>The original print clipping</figcaption>
              <div className="au-article-media au-clip-media">
                <img
                  src={clipping.scan}
                  alt={`${item.source} print clipping: “${item.headline}”`}
                  loading="lazy"
                  decoding="async"
                  style={{ maxWidth: clipping.maxWidth }}
                />
              </div>
            </figure>
          )}

          <Link className="au-text-link au-clip-back" to="/newsroom">
            All coverage <ArrowRight />
          </Link>
        </article>

        <MediaEnquiries />
      </div>
    </main>
  );
}

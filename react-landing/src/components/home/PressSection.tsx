import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { contact } from '../../data/contact';
import { formatPressDate, pressAnchor, pressByDate, type PressItem } from '../../data/pressReleases';
import { blogByDate } from '../../data/blogPosts';
import { ArrowRight, AuReveal } from './AuReveal';
import { BlogCard } from '../blog/BlogCard';
import '../../styles/press.css';
import '../../styles/blog.css';

/** Stories beside the featured one; more would not fit the one-screen layout. */
const SIDE_STORIES = 4;
/** Articles in the home page blog row. */
const HOME_ARTICLES = 3;

/** The story's place on the newsroom page. */
function newsroomHref(item: PressItem) {
  return `/newsroom#${pressAnchor(item)}`;
}

/**
 * Makes a whole card clickable when it has somewhere to go: the link covers
 * the card through `.au-card-link::after`, so the headline stays the
 * accessible name. `to` is a page on this site, `href` an outside article.
 */
function CardTitle({
  to,
  href,
  as: Tag,
  className,
  children,
}: {
  to?: string;
  href?: string;
  as: 'h3' | 'h4';
  className: string;
  children: ReactNode;
}) {
  let content = children;
  if (to) {
    content = (
      <Link className="au-card-link" to={to}>
        {children}
      </Link>
    );
  } else if (href) {
    content = (
      <a className="au-card-link" href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return <Tag className={className}>{content}</Tag>;
}

/** Media enquiries strip, shared by the home page and /newsroom. */
export function MediaEnquiries() {
  return (
    <AuReveal className="au-press-contact">
      <p>
        <strong>Media enquiries</strong>
        <span>For press kits, interviews and site visits for journalists.</span>
      </p>
      <a className="au-btn au-btn-line" href={contact.emailHref}>
        Contact our PR desk <ArrowRight />
      </a>
    </AuReveal>
  );
}

function FeaturedStory({ item }: { item: PressItem }) {
  return (
    <AuReveal as="article" className="au-press-feature is-linked">
      <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
      <div className="au-press-feature-body">
        <div className="au-press-meta">
          <span className="au-press-kind">{item.kind}</span>
          <time dateTime={item.date}>{formatPressDate(item.date)}</time>
        </div>
        <CardTitle to={newsroomHref(item)} as="h3" className="au-press-feature-title">
          {item.headline}
        </CardTitle>
        <p>{item.excerpt}</p>
        <span className="au-press-source">{item.source}</span>
      </div>
    </AuReveal>
  );
}

function StoryRow({ item }: { item: PressItem }) {
  return (
    <article className="au-press-item is-linked">
      <div className="au-press-thumb">
        <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
      </div>
      <div className="au-press-item-body">
        <span className="au-press-outlet">{item.source}</span>
        <CardTitle to={newsroomHref(item)} as="h4" className="au-press-item-title">
          {item.headline}
        </CardTitle>
        <div className="au-press-meta">
          <span>{item.kind}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={item.date}>{formatPressDate(item.date)}</time>
        </div>
      </div>
      <span className="au-press-go" aria-hidden="true">
        <ArrowRight />
      </span>
    </article>
  );
}

/**
 * "Newsroom": the latest press story large, the next ones by date beside it
 * (each opens on /newsroom), then the latest blog articles, then the media
 * desk.
 */
export function PressSection() {
  const pressHeadingId = useId();
  const blogHeadingId = useId();
  const [featured, ...rest] = pressByDate;
  const side = rest.slice(0, SIDE_STORIES);

  return (
    <section className="au-press" id="press" aria-labelledby={pressHeadingId}>
      <div className="au-wrap">
        {featured && (
          <>
            <AuReveal className="au-press-heading">
              <div>
                <span className="au-eyebrow">Newsroom</span>
                <h2 className="au-h2" id={pressHeadingId}>
                  Divine Vision <em>in the News.</em>
                </h2>
              </div>
              <Link className="au-text-link au-press-all" to="/newsroom">
                View all news <ArrowRight />
              </Link>
            </AuReveal>

            <div className="au-press-grid">
              <FeaturedStory item={featured} />
              <AuReveal className="au-press-list">
                {side.map((item) => (
                  <StoryRow key={item.id} item={item} />
                ))}
              </AuReveal>
            </div>
          </>
        )}

        {blogByDate.length > 0 && (
          <section className="au-blog" aria-labelledby={blogHeadingId}>
            <AuReveal className="au-blog-heading">
              <div>
                <span className="au-eyebrow">From Our Blog</span>
                <h3 className="au-blog-h" id={blogHeadingId}>
                  Insights <em>for Buyers.</em>
                </h3>
              </div>
              <Link className="au-text-link au-press-all" to="/blogs">
                View all articles <ArrowRight />
              </Link>
            </AuReveal>
            <AuReveal as="ol" className="au-bl-grid">
              {blogByDate.slice(0, HOME_ARTICLES).map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </AuReveal>
          </section>
        )}

        <MediaEnquiries />
      </div>
    </section>
  );
}

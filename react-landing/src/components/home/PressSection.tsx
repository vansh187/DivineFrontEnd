import { useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { contact } from '../../data/contact';
import { pressAnchor, pressWhen, pressByDate, type PressItem } from '../../data/pressReleases';
import { ArrowRight, AuReveal } from './AuReveal';
import '../../styles/press.css';

/** Stories beside the featured one; more would not fit the one-screen layout. */
const SIDE_STORIES = 4;

/** Where a card goes: the story's own address, else its place on the newsroom page. */
function storyTarget(item: PressItem) {
  if (!item.href) return { to: `/newsroom#${pressAnchor(item)}` };
  return item.href.startsWith('/') ? { to: item.href } : { href: item.href };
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

/**
 * The latest story as its coverage screenshot alone, filling the card: the
 * screenshot already carries the headline and photo. The headline is kept for
 * screen readers, and its link stretches over the whole card.
 */
function FeaturedStory({ item }: { item: PressItem }) {
  return (
    <AuReveal as="article" className="au-press-feature is-linked">
      <img src={item.image} alt="" loading="lazy" decoding="async" />
      <CardTitle {...storyTarget(item)} as="h3" className="au-press-feature-title">
        <span className="sr-only">
          {item.headline}, {item.source}, {pressWhen(item)}
        </span>
      </CardTitle>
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
        <CardTitle {...storyTarget(item)} as="h4" className="au-press-item-title">
          {item.headline}
        </CardTitle>
        <div className="au-press-meta">
          <span>{item.kind}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={item.date}>{pressWhen(item)}</time>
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
 * (each opens the article itself), then the media desk.
 */
export function PressSection() {
  const pressHeadingId = useId();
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

        <MediaEnquiries />
      </div>
    </section>
  );
}

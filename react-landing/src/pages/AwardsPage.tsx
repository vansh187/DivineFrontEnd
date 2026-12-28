import type { CSSProperties } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { awardMonth, awardsByDate, type AwardEvent, type AwardPhoto } from '../data/awards';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import { VisitCtaSection } from '../components/VisitCtaSection';
import { DvEmblem } from '../components/DivineVisionLogo';
import type { SiteOutletContext } from '../components/SiteLayout';
import { useGoBack } from '../hooks/useGoBack';
import '../styles/awards.css';

/* The laurel's shape: five pairs of leaves up each side of a circle. */
const WREATH_RADIUS = 21;
const LEAF_STEP = 28; // degrees between pairs
const LEAF_PAIRS = 5;
const LEAF_START = 105; // degrees: just left of the bottom of the circle
const LEAF_SPREAD = 34; // how far each leaf turns out from the stem

const round = (value: number) => Math.round(value * 100) / 100;
const point = (degrees: number, radius = WREATH_RADIUS) => {
  const radians = (degrees * Math.PI) / 180;
  return { x: round(32 + radius * Math.cos(radians)), y: round(32 + radius * Math.sin(radians)) };
};

/** One side of the wreath (-1 left, 1 right): a curved stem and its leaves. */
function Branch({ side }: { side: -1 | 1 }) {
  const angleAt = (step: number) => (side < 0 ? LEAF_START + step * LEAF_STEP : 180 - LEAF_START - step * LEAF_STEP);
  const from = point(angleAt(0));
  const to = point(angleAt(LEAF_PAIRS - 1));
  const leaves = [];
  for (let step = 0; step < LEAF_PAIRS; step += 1) {
    const angle = angleAt(step);
    const stem = point(angle);
    const along = side < 0 ? angle + 90 : angle - 90; // the way the stem grows
    for (const tilt of [LEAF_SPREAD, -LEAF_SPREAD]) {
      const direction = along + (side < 0 ? tilt : -tilt);
      const radians = (direction * Math.PI) / 180;
      const x = round(stem.x + 4.1 * Math.cos(radians));
      const y = round(stem.y + 4.1 * Math.sin(radians));
      leaves.push(
        <ellipse
          key={`${step}${tilt}`}
          cx={x}
          cy={y}
          rx="4.6"
          ry="1.9"
          transform={`rotate(${round(direction)} ${x} ${y})`}
        />,
      );
    }
  }
  return (
    <>
      <path
        d={`M${from.x} ${from.y}A${WREATH_RADIUS} ${WREATH_RADIUS} 0 0 ${side < 0 ? 1 : 0} ${to.x} ${to.y}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
      {leaves}
    </>
  );
}

/** A gold laurel wreath around a star: the mark on every award card. */
function Laurel() {
  return (
    <svg className="au-aw-laurel" viewBox="0 0 64 64" width="64" height="64" fill="currentColor" aria-hidden="true">
      <Branch side={-1} />
      <Branch side={1} />
      <path d="M32 22.5l2.6 5.9 6.4.6-4.9 4.3 1.5 6.3-5.6-3.4-5.6 3.4 1.5-6.3-4.9-4.3 6.4-.6z" />
    </svg>
  );
}

function Photo({
  photo,
  sizes,
  eager,
  className,
}: {
  photo: AwardPhoto;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  const set = (ext: string) => photo.widths.map((w) => `${photo.image}-${w}.${ext} ${w}w`).join(', ');
  const largest = photo.widths[photo.widths.length - 1];
  const style: CSSProperties | undefined = photo.focus ? { objectPosition: photo.focus } : undefined;
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        src={`${photo.image}-${largest}.jpg`}
        srcSet={set('jpg')}
        sizes={sizes}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        style={style}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    </picture>
  );
}

/**
 * The opening: the latest evening's stage photograph across the whole screen
 * under the header, fitted to one screen like the project pages, with the
 * page title in the open space at its lower left.
 */
function AwardsHero({ event }: { event: AwardEvent }) {
  const goBack = useGoBack('/');
  const [honour] = event.honours;
  return (
    <header className="au-aw-hero">
      <Photo photo={event.hero} sizes="100vw" eager className="au-aw-hero-img" />
      <div className="au-aw-hero-shade" aria-hidden="true" />
      <div className="au-aw-hero-in au-wrap">
        <div>
          <button type="button" className="au-aw-back" onClick={goBack}>
            ← Back
          </button>
        </div>
        <div className="au-aw-hero-copy">
          <p className="au-aw-hero-eyebrow">Awards</p>
          <h1 className="au-aw-hero-title">Honours &amp; recognition.</h1>
          {honour && (
            <p className="au-aw-hero-sub">
              {honour.title} {honour.season}, {event.organiser}.
            </p>
          )}
        </div>
      </div>
    </header>
  );
}

/** One evening: its award cards, then its portrait beside the details. */
function AwardEventSection({ event }: { event: AwardEvent }) {
  const titleId = `${event.id}-title`;
  const month = awardMonth(event.date);
  return (
    <section className="au-aw-section" aria-labelledby={titleId}>
      <h2 className="au-title" id={titleId}>
        {event.heading}
      </h2>
      <p className="au-sub au-aw-section-sub">
        {month}, {event.venue}
      </p>
      <p className="au-aw-section-intro">{event.intro}</p>

      <AuReveal as="ol" className="au-aw-honours">
        {event.honours.map((honour) => (
          <li key={honour.title} className="au-aw-card">
            {/* The Divine Vision emblem as a faint gold watermark behind the award. */}
            <DvEmblem className="au-aw-card-mark" />
            <Laurel />
            <p className="au-aw-label">{honour.label}</p>
            <h3 className="au-aw-title">{honour.title}</h3>
            <p className="au-aw-season">{honour.season}</p>
            <span className="au-aw-rule" aria-hidden="true" />
            <p className="au-aw-to">{honour.recipient}</p>
            {honour.role && <p className="au-aw-role">{honour.role}</p>}
            <p className="au-aw-by">
              <span>{event.organiser}</span>
              {event.research && <span>Research by {event.research}</span>}
            </p>
          </li>
        ))}
      </AuReveal>

      <AuReveal className="au-aw-story">
        <figure className="au-aw-story-photo">
          <div className="au-aw-mat">
            <Photo photo={event.photo} sizes="(max-width: 860px) 90vw, 420px" />
          </div>
          <figcaption>{event.photo.caption}</figcaption>
        </figure>
        <div className="au-aw-story-copy">
          <span className="au-eyebrow">The evening</span>
          <p className="au-aw-summary">{event.summary}</p>
          <dl className="au-aw-facts">
            <div>
              <dt>Presented by</dt>
              <dd>{event.organiser}</dd>
            </div>
            {event.research && (
              <div>
                <dt>Research by</dt>
                <dd>{event.research}</dd>
              </div>
            )}
            <div>
              <dt>Venue</dt>
              <dd>{event.venue}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>
                <time dateTime={event.date}>{month}</time>
              </dd>
            </div>
          </dl>
          <div className="au-aw-links">
            {event.announcement && (
              <a className="au-text-link" href={event.announcement.href} target="_blank" rel="noopener noreferrer">
                {event.announcement.label} <ArrowRight />
              </a>
            )}
            <Link className="au-text-link" to="/our-story">
              Founder’s page <ArrowRight />
            </Link>
          </div>
        </div>
      </AuReveal>
    </section>
  );
}

/**
 * /awards, built like the other main pages: a full-screen photograph, a
 * centred statement, then each awards evening (newest first) with
 * certificate-style cards and its portrait, and the site-visit panel.
 */
export function AwardsPage() {
  const { onBookVisit } = useOutletContext<SiteOutletContext>();
  const [latest] = awardsByDate;
  return (
    <main className="au-aw">
      {latest && <AwardsHero event={latest} />}

      <section className="au-aw-statement" aria-labelledby="aw-statement-title">
        <AuReveal className="au-wrap">
          <h2 id="aw-statement-title">Recognised for the work we do.</h2>
          <p className="au-sub">Awards &amp; recognition</p>
          <p className="au-aw-statement-body">
            Every honour we receive reflects the townships we have delivered, the families who live in them and the
            trust they place in us. Here are the awards Divine Vision Infratech and its leadership have received.
          </p>
        </AuReveal>
      </section>

      <div className="au-aw-body">
        {awardsByDate.map((event) => (
          <AwardEventSection key={event.id} event={event} />
        ))}

        {/* The home page's site-visit panel, as on the project pages. */}
        <VisitCtaSection onBookVisit={onBookVisit} className="au-aw-cta" />
      </div>
    </main>
  );
}

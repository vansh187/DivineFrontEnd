import { Link, useOutletContext } from 'react-router-dom';
import { deliveredRecords } from '../data/deliveredRecords';
import { yearsInOperation } from '../data/company';
import type { SiteOutletContext } from '../components/SiteLayout';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import { VisitCtaSection } from '../components/VisitCtaSection';
import '../styles/listing.css';
import '../styles/founder.css';

/** "Meet the Family": the client's own words for each, in the order they sent them. */
const family = [
  {
    name: 'Jawahar Lal Luthra',
    role: 'Chairman',
    image: '/founder/jawahar-lal-luthra.jpg',
    quote: 'Our journey is guided by a simple principle: to build not just structures, but legacies.',
  },
  {
    name: 'Himashu Luthra',
    role: 'Managing Director',
    image: '/founder/himashu-luthra-md.jpg',
    quote:
      'As the founder of Divine Vision Infratech, I believe in creating real estate solutions that blend luxury with accessibility. Our mission is to provide exceptional value to our customers without compromising on quality.',
  },
];

/** The family's history, in the order it happened (facts from the group's brochure). */
const journey = [
  {
    when: '1985',
    eyebrow: 'How it started',
    title: "A father's belief that ordinary land deserved better",
    text: 'In 1985, Jawahar Lal Luthra left Indri for Delhi to trade electronic parts in Lajpat Rai Market. Two decades later, in 2004, that same discipline turned toward real estate with Divine City on NH-1 — one plotted township that has since grown into 5 million+ sq. ft. delivered.',
  },
  {
    when: '2005',
    eyebrow: 'How we are growing',
    title: 'A second generation, trained on trust rather than scale',
    text: 'Himashu Luthra joined Divine Vision Infratech in 2005 after years in global electronics trade across five countries, choosing to build value the slower way: through approvals, plot planning and a name families in Ganaur, Karnal and Kurukshetra were willing to bet on.',
  },
  {
    when: 'Today',
    eyebrow: 'Where we are headed',
    title: 'A corridor legacy, handed to the next family in line',
    text: 'Suraksha Enclave and OPS Divine Greens carry that same standard forward — RERA-approved, club-amenitied, and planned for people who intend to actually live there, not just hold the paperwork.',
  },
];

/**
 * /our-story ("Founder's Page" in the menu): a cinematic opening (the MD's
 * office film beside the headline), Meet the Family (Chairman and MD cards,
 * each with their own words), the family's journey, the delivered record,
 * then the site-visit prompt.
 */
const HERO_FILM = '/our-story/our-story-hero.mp4';
const HERO_POSTER = '/our-story/our-story-hero-poster.jpg';

export function OurStoryPage() {
  const { onBookVisit } = useOutletContext<SiteOutletContext>();
  // Visitors who ask for less motion get the still frame instead of the film.
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <main className="au-page au-fs">
      {/* Cinematic opening: the MD's office film plays silently on the right
          and melts into navy on the left, where the headline sits. */}
      <section className="au-fs-hero" aria-labelledby="fs-title">
        <video
          className="au-fs-hero-film"
          src={HERO_FILM}
          poster={HERO_POSTER}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <div className="au-wrap au-fs-hero-copy">
          <span className="au-eyebrow">Founder&rsquo;s Page</span>
          <h1 className="au-fs-h1" id="fs-title">
            Honouring Our Legacy.
            <em>Securing Your Family&rsquo;s Tomorrow.</em>
          </h1>
          <p className="au-fs-intro">
            For {yearsInOperation}+ years, two generations of the Luthra family have turned NH-1 corridor land into
            RERA-approved townships that families actually live in, from Ganaur to Karnal to Kurukshetra.
          </p>
          <div className="au-fs-hero-actions">
            <a className="au-fs-btn is-gold" href="#family">
              Meet the Family
            </a>
            <button type="button" className="au-fs-btn" onClick={onBookVisit}>
              Book a Site Visit
            </button>
          </div>
        </div>
      </section>

      <section className="au-fs-family" id="family" aria-labelledby="family-title">
        <div className="au-wrap">
          <AuReveal className="au-fs-head is-centred">
            <span className="au-eyebrow">Meet the Family</span>
            <h2 className="au-h2" id="family-title">
              The family behind <em>Divine Vision.</em>
            </h2>
          </AuReveal>
        </div>
        <div className="au-wrap au-fs-cards">
          {family.map(({ name, role, image, quote }) => (
            <AuReveal as="article" key={name} className="au-fs-card">
              <span className="au-fs-photo">
                <img src={image} alt={`${name}, ${role}`} width={480} height={600} decoding="async" />
              </span>
              <span className="au-fs-role">{role}</span>
              <h2>{name}</h2>
              <blockquote>
                <p>{quote}</p>
              </blockquote>
            </AuReveal>
          ))}
        </div>
      </section>

      <section className="au-fs-journey" aria-labelledby="journey-title">
        <div className="au-wrap">
          <AuReveal className="au-fs-head">
            <span className="au-eyebrow">Our Journey</span>
            <h2 className="au-h2" id="journey-title">
              From one township <em>to a legacy.</em>
            </h2>
          </AuReveal>
          <ol className="au-fs-steps">
            {journey.map((stop) => (
              <AuReveal as="li" key={stop.eyebrow} className="au-fs-step">
                <span className="au-fs-when">{stop.when}</span>
                <span className="au-fs-step-eyebrow">{stop.eyebrow}</span>
                <h3>{stop.title}</h3>
                <p>{stop.text}</p>
              </AuReveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="au-fs-record" aria-labelledby="record-title">
        <div className="au-wrap">
          <AuReveal className="au-fs-head">
            <span className="au-eyebrow">The Record</span>
            <h2 className="au-h2" id="record-title">
              {deliveredRecords.length} projects, <em>delivered.</em>
            </h2>
          </AuReveal>
          <ol className="au-fs-records">
            {deliveredRecords.map((record) => (
              <li key={`${record.name}-${record.location}`}>
                <span className="au-fs-year">{record.year}</span>
                <div>
                  <h3>{record.name}</h3>
                  {record.detail && <p>{record.detail}</p>}
                </div>
                <span className="au-fs-place">{record.location}</span>
              </li>
            ))}
          </ol>
          <Link className="au-text-link au-fs-more" to="/residences">
            Explore our projects <ArrowRight />
          </Link>
        </div>
      </section>

      <VisitCtaSection onBookVisit={onBookVisit} />
    </main>
  );
}

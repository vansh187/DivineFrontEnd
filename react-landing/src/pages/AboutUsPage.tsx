import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import '../styles/listing.css';
import '../styles/about.css';

export const ABOUT_BANNER = '/about/team-banner.jpg';

/**
 * "Our Brand Promise": three photo cards, each with a gold line icon.
 * Commitment and Communication are free Unsplash License photos (commercial
 * use, no credit needed): images.unsplash.com photo-1582213782179-e0d53f98f2ca
 * and photo-1577962917302-cd874c4e31d2 (Smartworks Coworking).
 */
const promises = [
  {
    title: 'Commitment',
    image: '/about/promise-commitment.jpg',
    alt: 'Hands stacked together in a shared pledge',
    icon: ['M12 3l7 3v5.5c0 4.7-3 8.9-7 10-4-1.1-7-5.3-7-10V6l7-3Z', 'M8.5 12l2.5 2.5 4.5-5'],
  },
  {
    title: 'Communication',
    image: '/about/promise-communication.jpg',
    alt: 'A team meeting, with one colleague presenting to the others',
    icon: [
      'M4 4h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z',
      'M19 8h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1v3l-4-3h-4a1 1 0 0 1-1-1v-1',
    ],
  },
  {
    title: 'Client Satisfaction',
    image: '/townships/suraksha-hero.jpg',
    alt: 'Residents walking through Suraksha Enclave',
    icon: [
      'M3 11l9-7 9 7',
      'M5 9.5V20h14V9.5',
      'M12 17.5s-3.5-2.2-3.5-4.4a1.9 1.9 0 0 1 3.5-1.1 1.9 1.9 0 0 1 3.5 1.1c0 2.2-3.5 4.4-3.5 4.4Z',
    ],
  },
];

/** "Our Core Values", in the client's order, each with a gold line icon. */
const coreValues = [
  {
    title: 'Customer First',
    icon: ['M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z', 'M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6'],
  },
  {
    title: 'Win Win for All',
    icon: [
      'M8 3.5h8v5.5a4 4 0 0 1-8 0V3.5Z',
      'M16 5h3v1.5a3.5 3.5 0 0 1-3.4 3.5',
      'M8 5H5v1.5A3.5 3.5 0 0 0 8.4 10',
      'M12 13v3.5',
      'M8.5 20.5h7',
      'M10 16.5h4v4h-4Z',
    ],
  },
  {
    title: 'Be Humble to Each Other',
    icon: [
      'M8 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
      'M16 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
      'M3.5 19c0-2.8 2-4.8 4.5-4.8s4.5 2 4.5 4.8',
      'M11.5 19c0-2.8 2-4.8 4.5-4.8s4.5 2 4.5 4.8',
    ],
  },
  {
    title: 'On Time is Our Commitment',
    icon: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3.5 2'],
  },
  {
    title: 'Learn, Inspire & Grow',
    icon: [
      'M9.5 18h5',
      'M10.5 21h3',
      'M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2v.2h5.4v-.2c0-.8.3-1.5.9-2A6 6 0 0 0 12 3Z',
    ],
  },
];

function LineIcon({ paths }: { paths: string[] }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * Our Core Values: an editorial list of the five values beside a navy
 * showcase panel. Hovering a value brings its icon, number and name into the
 * panel (decorative, so hidden from screen readers; the list carries the text).
 */
function CoreValues() {
  const [active, setActive] = useState(0);
  const shown = coreValues[active];
  const number = (index: number) => String(index + 1).padStart(2, '0');

  return (
    <section className="au-values" aria-labelledby="values-title">
      <div className="au-wrap">
        <AuReveal className="au-values-head">
          <span className="au-eyebrow">What guides us</span>
          <h2 className="au-h2" id="values-title">
            Our Core <em>Values.</em>
          </h2>
        </AuReveal>
      </div>
      <div className="au-wrap au-values-grid">
        <div className="au-values-side">
          <div className="au-values-show" aria-hidden="true">
            <span className="au-values-show-mark">
              Divine
              <br />
              Vision
            </span>
            <div className="au-values-show-in" key={active}>
              <span className="au-values-show-icon">
                <LineIcon paths={shown.icon} />
              </span>
              <span className="au-values-show-title">{shown.title}</span>
            </div>
          </div>
        </div>

        <ol className="au-values-list">
          {coreValues.map(({ title, icon }, index) => (
            <li
              key={title}
              className={`au-values-row${index === active ? ' is-active' : ''}`}
              onMouseEnter={() => setActive(index)}
            >
              <span className="au-values-row-num" aria-hidden="true">
                {number(index)}
              </span>
              <h3>{title}</h3>
              <span className="au-values-row-icon">
                <LineIcon paths={icon} />
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * /about-us ("Our Company" in the menu): the team banner, then the company
 * statement as the client wrote it (one justified column), Our Brand Promise,
 * Our Vision and Our Core Values.
 */
export function AboutUsPage() {
  return (
    <>
      <link rel="preload" as="image" href={ABOUT_BANNER} fetchPriority="high" />
      <main className="au-page au-about-page">
        {/* Hero banner: the team photo alone, full width under the header. */}
        <section className="au-about-hero" aria-labelledby="about-title">
          <img
            src={ABOUT_BANNER}
            alt="The Divine Vision Infratech team together at a festive celebration"
            width={1470}
            height={862}
            decoding="async"
            fetchPriority="high"
          />
          {/* No text over the photo; the page title is for screen readers only. */}
          <h1 className="sr-only" id="about-title">
            Our Company
          </h1>
        </section>

        <div className="au-wrap">
          <section className="au-about-body" aria-labelledby="about-company-title">
            <AuReveal className="au-about-text">
              <h2 className="sr-only" id="about-company-title">
                About Divine Vision Infratech
              </h2>
              <p className="au-about-lead">
                Divine Vision Infratech, established in 2005, has become a distinguished name in the real estate arena.
              </p>
              <p>
                We are steadfast in our commitment to uncompromising quality and pioneering innovation. Our success
                speaks for itself: 7 projects delivered and over 5,000 thrilled homeowners stand as a testament to our
                dedication.
              </p>
              <p>
                We are driven by a passion to transform dreams into tangible realities. This is achieved through
                synergistic collaboration with our clients and an unwavering adherence to the most rigorous construction
                standards.
              </p>
              <div className="au-about-links">
                <Link className="au-btn au-btn-line" to="/residences">
                  Explore our projects <ArrowRight />
                </Link>
                <Link className="au-text-link" to="/our-story">
                  Meet our founder <ArrowRight />
                </Link>
              </div>
            </AuReveal>

          </section>

          <section className="au-promise" aria-labelledby="promise-title">
            <AuReveal className="au-promise-head">
              <span className="au-eyebrow">What we stand by</span>
              <h2 className="au-h2" id="promise-title">
                Our Brand <em>Promise.</em>
              </h2>
            </AuReveal>
            <ul className="au-promise-grid">
              {promises.map(({ title, image, alt, icon }) => (
                <AuReveal as="li" key={title} className="au-promise-tile">
                  <div className="au-promise-media">
                    <img src={image} alt={alt} loading="lazy" decoding="async" />
                  </div>
                  <div className="au-promise-body">
                    <span className="au-promise-icon">
                      <LineIcon paths={icon} />
                    </span>
                    <h3>{title}</h3>
                  </div>
                </AuReveal>
              ))}
            </ul>
          </section>
        </div>

        {/* Our Vision: full-width band over the OPS Divine Greens street render. */}
        <section className="au-vision" aria-labelledby="vision-title">
          <img src="/townships/ops-hero.jpg" alt="" loading="lazy" decoding="async" />
          <AuReveal className="au-wrap au-vision-copy">
            <span className="au-eyebrow">Our Vision</span>
            <h2 className="au-vision-h2" id="vision-title">
              Your Success is <em>Our Priority.</em>
            </h2>
            <p>
              We are dedicated to transforming the landscape of real estate with a focus on creating spaces that resonate
              with the dreams and aspirations of our clients. Every project we undertake is a commitment to excellence,
              innovation, and the highest standards of quality. We believe that a home is more than just a
              structure&mdash;it&rsquo;s a sanctuary, a place where memories are made. Our vision is to build not just
              properties, but thriving communities where people can live, grow, and prosper. With an unwavering
              commitment to transparency and client satisfaction, we aim to be the most trusted name in real estate.
            </p>
          </AuReveal>
        </section>

        <CoreValues />
      </main>
    </>
  );
}

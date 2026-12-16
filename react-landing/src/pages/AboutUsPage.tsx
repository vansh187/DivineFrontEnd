import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DvEmblem } from '../components/DivineVisionLogo';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import { PageBackArrow } from '../components/PageBackArrow';
import '../styles/listing.css';
import '../styles/about.css';

export const ABOUT_BANNER = '/about/office-reception.jpg';

/** "Our Core Values", in the client's order and words, each with a gold line icon. */
const coreValues = [
  {
    title: 'Customer First',
    text: 'Our customers are at the heart of everything we do. We strive to understand their needs, build lasting relationships and deliver experiences rooted in trust and satisfaction.',
    icon: ['M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z', 'M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6'],
  },
  {
    title: 'Win-Win for All',
    text: 'We believe in creating value for everyone we work with. Through collaboration, fairness and mutual growth, we build relationships where everyone succeeds.',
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
    title: 'Respect & Humility',
    text: 'We treat everyone with respect, honesty and humility. We value every individual, encourage open communication and believe that mutual respect builds stronger relationships.',
    icon: [
      'M8 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
      'M16 10a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
      'M3.5 19c0-2.8 2-4.8 4.5-4.8s4.5 2 4.5 4.8',
      'M11.5 19c0-2.8 2-4.8 4.5-4.8s4.5 2 4.5 4.8',
    ],
  },
  {
    title: 'Commitment to Timeliness',
    text: 'We value time and take our commitments seriously. We believe in accountability, disciplined execution and working consistently towards our goals.',
    icon: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3.5 2'],
  },
  {
    title: 'Learn, Inspire & Grow',
    text: 'We embrace continuous learning, encourage new ideas and inspire one another to grow. We believe that progress begins with knowledge, innovation and a willingness to improve.',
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
 * Our Core Values: an editorial list of the five values (name and the
 * client's line under it) beside a navy showcase panel (the brand emblem as its watermark). Hovering a value brings its icon, number and name into the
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
            {/* The Divine Vision emblem as a faint gold watermark behind the value. */}
            <DvEmblem className="au-values-show-mark" />
            <div className="au-values-show-in" key={active}>
              <span className="au-values-show-icon">
                <LineIcon paths={shown.icon} />
              </span>
              <span className="au-values-show-title">{shown.title}</span>
            </div>
          </div>
        </div>

        <ol className="au-values-list">
          {coreValues.map(({ title, text, icon }, index) => (
            <li
              key={title}
              className={`au-values-row${index === active ? ' is-active' : ''}`}
              onMouseEnter={() => setActive(index)}
            >
              <span className="au-values-row-num" aria-hidden="true">
                {number(index)}
              </span>
              <div className="au-values-row-text">
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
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
 * /about-us ("Our Company" in the menu): the office reception banner, the
 * client's introduction (three centred serif paragraphs) and its links, then
 * Our Vision and Mission, Our Core Values and Our Future Direction.
 */
export function AboutUsPage() {
  return (
    <>
      <link rel="preload" as="image" href={ABOUT_BANNER} fetchPriority="high" />
      <main className="au-page au-about-page">
        {/* Hero banner: the reception photo alone, full width under the header. */}
        <section className="au-about-hero" aria-labelledby="about-title">
          <img
            src={ABOUT_BANNER}
            alt="The Divine Vision reception: a marble front desk beneath the gold Divine Vision logo and the line Shaping Spaces. Enriching Lives."
            width={1082}
            height={608}
            decoding="async"
            fetchPriority="high"
          />
          {/* No text over the photo; the page title is for screen readers only. */}
          <h1 className="sr-only" id="about-title">
            Our Company
          </h1>
        </section>

        <div className="au-wrap">
          {/* In the page under the banner, not floating over the photo. */}
          <div className="au-about-back">
            <PageBackArrow />
          </div>

          <section className="au-about-body" aria-labelledby="about-company-title">
            <h2 className="sr-only" id="about-company-title">
              About Divine Vision Infratech
            </h2>
            {/* The client's introduction, straight after the banner: three
                paragraphs in one style, framed by two short gold rules. */}
            <AuReveal className="au-about-intro">
              <p>
                Established in 2005, Divine Vision Infratech is shaping Haryana’s real estate landscape through
                thoughtfully planned developments. Built on trust, transparency and quality, our journey continues to
                create spaces and enrich lives.
              </p>
              <p>
                Divine Vision Infratech Pvt. Ltd. is a Haryana-based real estate development company specialising in
                plotted developments and thoughtfully planned residential communities.
              </p>
              <p>
                With a presence across Ganaur, Sonipat, Karnal and Kurukshetra, our journey is built on transparency,
                quality and customer trust. Guided by a vision for responsible growth, we continue to explore emerging
                opportunities and contribute to Haryana’s evolving real estate landscape.
              </p>
            </AuReveal>
            <div className="au-about-links">
              <Link className="au-btn au-btn-line" to="/residences">
                Explore our projects <ArrowRight />
              </Link>
              <Link className="au-text-link" to="/our-story">
                Meet our founder <ArrowRight />
              </Link>
            </div>
          </section>
        </div>

        {/* Our Vision and Our Mission: full-width band over the OPS Divine Greens
            street render, the two side by side on wide screens. */}
        <section className="au-vision" aria-label="Our vision and mission">
          <img src="/townships/ops-hero.jpg" alt="" loading="lazy" decoding="async" />
          <div className="au-wrap au-vision-grid">
            <AuReveal className="au-vision-copy">
              <span className="au-eyebrow">Our Vision</span>
              <h2 className="au-vision-h2">
                Building a Legacy <em>Beyond Developments</em>
              </h2>
              <p>
                To become one of Haryana’s most trusted and progressive real estate brands by creating thoughtfully
                planned communities that inspire better living, encourage growth and shape the future of the region.
              </p>
            </AuReveal>
            <AuReveal className="au-vision-copy">
              <span className="au-eyebrow">Our Mission</span>
              <h2 className="au-vision-h2">
                Turning Aspirations into <em>Meaningful Spaces</em>
              </h2>
              <p>
                To develop well-planned, quality-driven and strategically located projects that bring together
                connectivity, thoughtful design and customer-focused development. We are committed to transparency,
                lasting relationships and creating long-term value for our customers and stakeholders.
              </p>
            </AuReveal>
          </div>
        </section>

        <CoreValues />

        {/* Our Future Direction, closing on the company name and tagline. */}
        <section className="au-future" aria-labelledby="future-title">
          <AuReveal className="au-wrap au-future-in">
            <span className="au-eyebrow">Our Future Direction</span>
            <h2 className="au-h2" id="future-title">
              Growing with <em>Tomorrow’s Aspirations</em>
            </h2>
            <p>
              As Haryana’s real estate landscape evolves, Divine Vision aims to expand its regional presence, explore
              emerging growth opportunities and develop thoughtfully planned communities.
            </p>
            <p>
              With a focus on quality, connectivity, customer relationships and responsible growth, we strive to create
              lasting value and contribute to the future of modern living.
            </p>
            <div className="au-future-sign">
              <span className="au-future-name">Divine Vision Infratech Pvt. Ltd.</span>
              <span className="au-future-tag">Shaping Spaces. Enriching Lives.</span>
            </div>
          </AuReveal>
        </section>
      </main>
    </>
  );
}

import { Link } from 'react-router-dom';
import { company, yearsInOperation } from '../../data/company';
import { prefetchRouteAssets } from '../../utils/routePreload';
import { AuReveal, useInViewOnce } from './AuReveal';
import { CountUp, type Stat } from './StatsStatement';
import { YearsBadge } from './YearsBadge';

const legacyStats: Stat[] = [
  { value: yearsInOperation, suffix: '+', label: 'Years in operation' },
  { value: 5000, suffix: '+', label: 'Satisfied clients' },
  { value: 2, label: 'New upcoming' },
  { value: 5, label: 'Cities' },
  { value: 5, suffix: 'M', label: 'Sq ft delivered' },
];

/** "About us": an image-filled years numeral, the brand story, and the proof points. */
export function AboutLegacy() {
  const [statsRef, statsInView] = useInViewOnce<HTMLDivElement>(0.35);

  return (
    <section className="au-about au-wrap" id="about" aria-labelledby="about-title">
      <div className="au-about-grid">
        <YearsBadge />

        <AuReveal className="au-about-copy">
          <span className="au-eyebrow">A Legacy of Excellence</span>
          <h2 className="au-h2" id="about-title">
            Build your dream home <em>with Divine&nbsp;Vision.</em>
          </h2>
          <p>
            Divine Vision Infratech, established in {company.foundedYear}, has become a distinguished name in the real
            estate arena. We are steadfast in our commitment to uncompromising quality and pioneering innovation. Our
            success speaks for itself: over 5,000 thrilled homeowners stand as a testament to our dedication.
          </p>
          <p>
            We are driven by a passion to transform dreams into tangible realities. This is achieved through synergistic
            collaboration with our clients and an unwavering adherence to the most rigorous construction standards.
          </p>
          <Link
            className="au-text-link au-about-more"
            to="/our-story"
            onMouseEnter={() => prefetchRouteAssets('/our-story')}
            onFocus={() => prefetchRouteAssets('/our-story')}
          >
            Discover more
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </AuReveal>
      </div>

      <div ref={statsRef} className={`au-about-stats au-rv${statsInView ? ' is-in' : ''}`}>
        {legacyStats.map((stat) => (
          <div key={stat.label}>
            <CountUp stat={stat} run={statsInView} />
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

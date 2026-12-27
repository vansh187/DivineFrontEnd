import { Link } from 'react-router-dom';
import { ArrowRight } from '../components/home/AuReveal';
import '../styles/listing.css';

/**
 * Holding page for header links whose content the client has not sent yet
 * (Life at Divine Vision, Awards, Industrial Projects). Swap the route for a
 * real page once it is.
 */
export function ComingSoonPage({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <main className="au-page au-listing">
      <div className="au-wrap" style={{ minHeight: '50vh', display: 'grid', placeContent: 'center', textAlign: 'center' }}>
        <span className="au-eyebrow">{eyebrow}</span>
        <h1 className="au-ph-h1">
          {title} coming soon.
        </h1>
        <p className="au-justify-c" style={{ maxWidth: '44ch', margin: '18px auto 28px', color: 'var(--au-soft)' }}>
          We are putting this page together. In the meantime, explore our projects or get in touch with our team.
        </p>
        <div>
          <Link className="au-btn au-btn-line" to="/residences">
            Explore our projects <ArrowRight />
          </Link>
        </div>
      </div>
    </main>
  );
}

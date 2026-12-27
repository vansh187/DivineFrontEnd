import { useState } from 'react';
import { contact } from '../data/contact';
import { BrochureLibrary } from './BrochureLibrary';

/**
 * Closing prompt on the home and Projects pages: plan a visit, call, or grab a
 * brochure. `className` lets a page fit the panel to its own content width.
 */
export function VisitCtaSection({ onBookVisit, className }: { onBookVisit?: () => void; className?: string }) {
  const [brochuresOpen, setBrochuresOpen] = useState(false);

  return (
    <>
      <section className={className ? `au-cta ${className}` : 'au-cta'} id="visit">
        <div className="au-cta-bg" aria-hidden="true">
          <img src="/stories/drone-park-poster.jpg" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="au-wrap">
          <span className="au-eyebrow">Site visits · 7 days a week</span>
          <h2>See It. Experience It. Make It Yours.</h2>
          <p className="au-cta-sub">Visit the site before you make your decision.</p>

          <div className="au-cta-actions">
            <button type="button" className="au-btn au-btn-line" onClick={onBookVisit}>
              Plan my visit
            </button>
            <a className="au-btn au-btn-line" href={contact.phoneHref}>
              Call {contact.phone}
            </a>
            <button
              type="button"
              className="au-btn au-btn-line"
              aria-haspopup="dialog"
              onClick={() => setBrochuresOpen(true)}
            >
              Download brochure
            </button>
          </div>
        </div>
      </section>

      {/* Outside the section, so none of its text and image styles reach the dialog. */}
      <BrochureLibrary open={brochuresOpen} onClose={() => setBrochuresOpen(false)} />
    </>
  );
}

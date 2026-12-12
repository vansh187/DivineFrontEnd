import { useEffect, useRef, useState } from 'react';
import { contact } from '../data/contact';
import { brochureList } from '../data/brochures';

/** Closing prompt on the home page: plan a visit, call, or grab a brochure. */
export function VisitCtaSection({ onBookVisit }: { onBookVisit?: () => void }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <section className="au-cta" id="visit">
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

          <div ref={containerRef} className="au-cta-pop-wrap">
            <button
              type="button"
              className="au-btn au-btn-line"
              onClick={() => setOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={open}
              style={{ width: '100%' }}
            >
              Download brochure
            </button>

            {open && (
              <div role="menu" aria-label="Choose a brochure to download" className="au-menu-pop">
                {brochureList.map((option) => (
                  <a
                    key={option.id}
                    role="menuitem"
                    href={option.href}
                    download={option.fileName}
                    onClick={() => setOpen(false)}
                  >
                    <span>
                      <b>{option.label}</b>
                      <small>{option.meta}</small>
                    </span>
                    <span aria-hidden="true" style={{ color: 'var(--au-blue)', fontSize: 18 }}>
                      ↓
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

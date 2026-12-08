import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { testimonials } from '../../data/testimonials';
import { AuReveal } from './AuReveal';
import '../../styles/testimonials.css';

function initials(name: string) {
  return name
    .replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, '')
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
    </svg>
  );
}

export function Testimonials() {
  const headingId = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setAtStart(track.scrollLeft <= 4);
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updateEdges();
    track.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);
    return () => {
      track.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges]);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>('.au-trust-card');
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  };

  return (
    <section className="au-trust" id="testimonials" aria-labelledby={headingId}>
      <div className="au-wrap">
        <AuReveal className="au-trust-heading">
          <div>
            <span className="au-eyebrow">Testimonials</span>
            <h2 className="au-h2" id={headingId}>
              What Our Homeowners <em>Say.</em>
            </h2>
          </div>
          <div className="au-trust-nav">
            <button type="button" aria-label="Previous testimonial" onClick={() => scrollByCard(-1)} disabled={atStart}>
              <Chevron dir="left" />
            </button>
            <button type="button" aria-label="Next testimonial" onClick={() => scrollByCard(1)} disabled={atEnd}>
              <Chevron dir="right" />
            </button>
          </div>
        </AuReveal>

        <AuReveal>
          <div className="au-trust-track" ref={trackRef} role="list" tabIndex={0} aria-label="Customer testimonials">
            {testimonials.map((story) => (
              <figure key={story.id} className="au-trust-card" role="listitem">
                <span className="au-trust-mark" aria-hidden="true">“</span>
                <blockquote>
                  <p>{story.quote}</p>
                </blockquote>
                <figcaption>
                  <span className="au-trust-avatar" aria-hidden="true">{initials(story.name)}</span>
                  <span className="au-trust-who">
                    <strong>{story.name}</strong>
                    {story.project && <span>{story.project}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </AuReveal>
      </div>
    </section>
  );
}

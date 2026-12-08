import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface Slide {
  src: string;
  place: string;
  project: string;
  /** Focal point for the portrait crop of a landscape photo. */
  focus?: string;
}

/** Opens on the OPS Divine Greens brand frame, then real site photography
 *  across live and delivered townships. */
const slides: Slide[] = [
  { src: '/stories/ops-divine-intro-poster.jpg', place: 'Now selling', project: 'OPS Divine Greens' },
  { src: '/site-progress/divine-greens/divine-greens-entrance-fountain.jpg', place: 'Entrance fountain', project: 'OPS Divine Greens' },
  { src: '/site-progress/suraksha/suraksha-park-pathway.jpg', place: 'Park pathway', project: 'Suraksha Enclave' },
  { src: '/site-progress/suraksha/suraksha-presidia-heights-wide.jpg', place: 'Residential towers', project: 'Presidia Heights', focus: '38% 50%' },
  { src: '/site-progress/suraksha/suraksha-divine-city-entrance.jpg', place: 'Township entrance', project: 'Divine City' },
  { src: '/site-progress/suraksha/suraksha-enclave-gate.jpg', place: 'Main gate', project: 'Suraksha Enclave' },
  { src: '/site-progress/suraksha/suraksha-destination-building.jpg', place: 'Retail & offices', project: 'The Destination', focus: '42% 50%' },
];

const HOLD_MS = 5200;

/**
 * Slow crossfading gallery for the About section: each photo eases out of a
 * gentle zoom, story-style progress bars mark the sequence (and can be tapped),
 * and it pauses on hover or when scrolled out of view.
 */
export function AboutGallery() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const running = visible && !paused && !reducedMotion;

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [running, index]);

  const current = slides[index];

  return (
    <div
      ref={rootRef}
      className={`au-gal${running ? ' is-running' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="group"
      aria-roledescription="slideshow"
      aria-label="Divine Vision townships"
    >
      {slides.map((slide, i) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={i === index ? `${slide.place}, ${slide.project}` : ''}
          aria-hidden={i !== index}
          className={i === index ? 'is-on' : ''}
          style={slide.focus ? { objectPosition: slide.focus } : undefined}
          loading={i < 2 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
        />
      ))}

      <div className="au-gal-bars">
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            className={i < index ? 'is-done' : i === index ? 'is-on' : ''}
            aria-label={`Show ${slide.place}, ${slide.project}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          >
            {/* key restarts the fill animation whenever this bar becomes active */}
            <i key={i === index ? `on-${index}` : 'off'} style={{ animationDuration: `${HOLD_MS}ms` }} />
          </button>
        ))}
      </div>

      <span className="au-about-cap au-glass" aria-live="polite">
        <span key={index} className="au-gal-cap">
          <b>{current.project}</b>
          <small>{current.place}</small>
        </span>
      </span>
    </div>
  );
}

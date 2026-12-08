import { useEffect, useState } from 'react';
import { HeroMedia, HeroSoundToggle, useHeroSound } from './HeroMedia';
import { ArrowRight } from './home/AuReveal';
import { onSectionClick } from '../utils/scrollToSection';
import { istDayPart, type DayPart } from '../utils/istGreeting';

type HeroSectionProps = {
  onBookVisit?: () => void;
};

/** "Living light": the hero footage is tinted to the time of day in India. */
const dayTint: Record<DayPart, string> = {
  morning: 'linear-gradient(160deg,rgba(255,240,205,.55),transparent 60%)',
  afternoon: 'linear-gradient(180deg,rgba(255,255,255,.25),transparent 60%)',
  evening: 'linear-gradient(200deg,rgba(186,196,235,.55),rgba(240,226,200,.25) 60%,transparent)',
};

/** Current IST day part, re-checked every minute so an open tab rolls over on time. */
function useIstDayPart(): DayPart {
  const [part, setPart] = useState<DayPart>(() => istDayPart());
  useEffect(() => {
    const timer = window.setInterval(() => setPart(istDayPart()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return part;
}

export function HeroSection({ onBookVisit }: HeroSectionProps) {
  const sound = useHeroSound();
  const slot = useIstDayPart();

  return (
    <header className="au-hero" id="top">
      <div className="au-frame">
        <div className="au-frame-media">
          <HeroMedia sound={sound} />
        </div>
        <div className="au-light" style={{ background: dayTint[slot] }} />
        <HeroSoundToggle sound={sound} />
      </div>

      <div className="au-hero-card">
        <h1>
          <span className="au-ln">
            <span>Shaping spaces.</span>
          </span>
          <span className="au-ln">
            <span>
              <em>Enriching lives.</em>
            </span>
          </span>
        </h1>
        <div className="au-ctas">
          <a className="au-btn au-btn-primary" href="#projects" onClick={onSectionClick('projects')}>
            <span>Explore townships</span> <ArrowRight />
          </a>
          <button type="button" className="au-btn au-btn-line" onClick={onBookVisit}>
            Plan a site visit
          </button>
        </div>
      </div>
    </header>
  );
}

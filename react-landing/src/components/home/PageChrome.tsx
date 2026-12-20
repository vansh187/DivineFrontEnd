import { useEffect, useState } from 'react';
import { DvEmblem, DvTagline } from '../DivineVisionLogo';

const INTRO_KEY = 'dvIntro';

function introAlreadySeen() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
}

/** The emblem "constructs" itself once per browser session, then wipes away. */
export function BrandIntro() {
  const [phase, setPhase] = useState<'hidden' | 'in' | 'out'>(() => (introAlreadySeen() ? 'hidden' : 'in'));

  useEffect(() => {
    if (phase !== 'in') return;
    document.body.classList.add('au-lock');
    const outTimer = window.setTimeout(() => {
      setPhase('out');
      document.body.classList.remove('au-lock');
      try {
        window.sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        /* private mode — the intro will just replay next visit */
      }
    }, 2300);
    return () => {
      window.clearTimeout(outTimer);
      document.body.classList.remove('au-lock');
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'out') return;
    const removeTimer = window.setTimeout(() => setPhase('hidden'), 1200);
    return () => window.clearTimeout(removeTimer);
  }, [phase]);

  if (phase === 'hidden') return null;

  return (
    <div className={`au-intro${phase === 'out' ? ' is-out' : ''}`} aria-hidden="true" data-lenis-prevent>
      <div className="au-intro-in">
        <span className="au-intro-e">
          <DvEmblem />
        </span>
        <i className="dv-wm" />
        <DvTagline />
      </div>
    </div>
  );
}

/** Feeds the pointer position into every `.au-glass` panel's specular highlight. */
export function useGlassPointer() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return;
    const onMove = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const glass = target?.closest?.('.au-glass') as HTMLElement | null;
      if (!glass) return;
      const rect = glass.getBoundingClientRect();
      glass.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      glass.style.setProperty('--my', `${event.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export interface Stat {
  value: number;
  label: string;
  suffix?: string;
  /** Years count up from 1990 and skip the thousands separator. */
  year?: boolean;
}

function formatStat(stat: Stat, value: number) {
  return (stat.year ? String(value) : value.toLocaleString('en-IN')) + (stat.suffix ?? '');
}

export function CountUp({ stat, run }: { stat: Stat; run: boolean }) {
  const reducedMotion = usePrefersReducedMotion();
  const from = stat.year ? 1990 : 0;
  const [value, setValue] = useState(stat.value);

  useEffect(() => {
    if (!run || reducedMotion) return;
    let frame = 0;
    let start: number | null = null;
    const tick = (time: number) => {
      start ??= time;
      const progress = Math.min((time - start) / 1800, 1);
      setValue(Math.round(from + (stat.value - from) * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, reducedMotion, from, stat.value]);

  return <b>{formatStat(stat, value)}</b>;
}

/** The statement is always fully visible: no scroll-driven fading. */
export function HomeStatement() {
  return (
    <section className="au-statement au-wrap">
      <h2 className="au-statement-title">
        Shaping Spaces. <span className="au-w is-g">Enriching Lives.</span>
      </h2>
      <div className="au-statement-body">
        <p>
          At Divine Vision Infratech, we believe that meaningful development goes beyond creating spaces — it is about
          shaping better opportunities for people and communities. With a focus on planned residential developments,
          plotted communities and commercial spaces, we aim to create environments that bring together connectivity,
          convenience and long-term value.
        </p>
        <p>
          Driven by experience, transparency and a commitment to quality, we continue to explore emerging growth
          destinations across Haryana, creating developments that align with evolving aspirations and the needs of
          tomorrow.
        </p>
      </div>
    </section>
  );
}

import type { CSSProperties } from 'react';
import { company, yearsInOperation } from '../../data/company';
import { useInViewOnce } from './AuReveal';

const digits = String(yearsInOperation).split('').map(Number);
/** Every column spins through one full 0–9 cycle before landing on its digit. */
const STRIP = Array.from({ length: 20 }, (_, i) => i % 10);

/**
 * "21+ YEARS since 2005" as a once-only reveal: the digits roll in like an
 * odometer, then the township photo develops inside the numerals.
 */
export function YearsBadge() {
  const [ref, inView] = useInViewOnce<HTMLDivElement>(0.4);

  return (
    <div ref={ref} className={`au-years${inView ? ' is-in' : ''}`}>
      <div className="au-years-body" aria-hidden="true">
        <span className="au-years-num">
          <span className="au-odo">
            {digits.map((digit, index) => (
              <span
                key={index}
                className="au-odo-col"
                style={{ '--n': 10 + digit, '--i': index } as CSSProperties}
              >
                <span className="au-odo-size">{digit}</span>
                <span className="au-odo-strip">
                  {STRIP.slice(0, 11 + digit).map((d, k) => (
                    <span key={k}>{d}</span>
                  ))}
                </span>
              </span>
            ))}
          </span>
          <span className="au-years-tex">{yearsInOperation}</span>
          <i>+</i>
        </span>
        <span className="au-years-label">Years</span>
        <span className="au-years-since">since {company.foundedYear}</span>
      </div>
      <span className="sr-only">
        {yearsInOperation}+ years, since {company.foundedYear}
      </span>
    </div>
  );
}

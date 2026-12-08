import { useId, type ReactNode } from 'react';
import { presenceCategories, type PresenceCategory } from '../../data/industryPresence';
import { AuReveal } from './AuReveal';
import '../../styles/presence.css';

const dateFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' });

function CategoryIcon({ id }: { id: PresenceCategory['id'] }) {
  const paths: Record<PresenceCategory['id'], ReactNode> = {
    features: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </>
    ),
    leadership: (
      <>
        <path d="M4 18v-1a5 5 0 0 1 5-5h0a5 5 0 0 1 5 5v1" />
        <circle cx="9" cy="7" r="3" />
        <path d="M15 7.5h5M15 11h5M17 14.5h3" />
      </>
    ),
    recognition: (
      <>
        <circle cx="12" cy="9" r="5" />
        <path d="M9 13.5 7.5 21l4.5-2.5 4.5 2.5L15 13.5" />
      </>
    ),
  };
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[id]}
    </svg>
  );
}

export function IndustryPresence() {
  const headingId = useId();

  return (
    <section className="au-presence" id="presence" aria-labelledby={headingId}>
      <div className="au-wrap">
        <AuReveal className="au-presence-heading">
          <h2 className="au-h2" id={headingId}>
            Our Growing <em>Industry Presence.</em>
          </h2>
          <p>Explore our latest features, leadership perspectives and recognition across the real estate landscape.</p>
        </AuReveal>

        <div className="au-presence-grid">
          {presenceCategories.map((category, index) => (
            <AuReveal key={category.id} as="article" className="au-presence-card">
              <div className="au-presence-card-top">
                <span className="au-presence-icon">
                  <CategoryIcon id={category.id} />
                </span>
                <span className="au-presence-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>
              <h3>{category.title}</h3>
              <p className="au-presence-summary">{category.summary}</p>
              <ul>
                {category.entries.map((entry) => (
                  <li key={`${entry.date}-${entry.title}`}>
                    <time dateTime={entry.date}>{dateFormat.format(new Date(`${entry.date}T00:00:00`))}</time>
                    <strong>
                      {entry.href ? (
                        <a href={entry.href} target="_blank" rel="noreferrer">
                          {entry.title}
                        </a>
                      ) : (
                        entry.title
                      )}
                    </strong>
                    <span>{entry.source}</span>
                  </li>
                ))}
              </ul>
            </AuReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { pressAnchor, pressWhen, pressByDate, type PressItem } from '../data/pressReleases';
import { ArrowRight } from '../components/home/AuReveal';
import { MediaEnquiries } from '../components/home/PressSection';
import { PageBackArrow } from '../components/PageBackArrow';
import '../styles/press.css';
import '../styles/listing.css';
import '../styles/newsroom.css';

const ALL = 'All';

function ExpandIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3.5h4.5V8M8 16.5H3.5V12M16.5 3.5 11.5 8.5M3.5 16.5l5-5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

function ReadMore({ item }: { item: PressItem }) {
  return (
    <StoryLink item={item} className="au-nr-read">
      {item.linkLabel ?? 'Read story'} <ArrowRight />
    </StoryLink>
  );
}

function Meta({ item }: { item: PressItem }) {
  return (
    <p className="au-nr-meta">
      <span className="au-nr-kind">{item.kind}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={item.date}>{pressWhen(item)}</time>
    </p>
  );
}

interface CardProps {
  item: PressItem;
  current: boolean;
  latest: boolean;
  onView: (item: PressItem) => void;
}

/** Opens the story: an outside article in a new tab, a print clipping's page here. */
function StoryLink({ item, className, children, tabIndex }: { item: PressItem; className?: string; children: ReactNode; tabIndex?: number }) {
  if (!item.href) return <span className={className}>{children}</span>;
  if (item.href.startsWith('/')) {
    return (
      <Link className={className} to={item.href} tabIndex={tabIndex}>
        {children}
      </Link>
    );
  }
  return (
    <a className={className} href={item.href} target="_blank" rel="noreferrer" tabIndex={tabIndex}>
      {children}
    </a>
  );
}

/**
 * One story: its coverage screenshot, publication, headline, type and month.
 * The screenshot and headline open the story; the corner button shows the
 * screenshot full size.
 */
function StoryCard({ item, current, latest, onView }: CardProps) {
  return (
    <li id={pressAnchor(item)} className={`au-nr-card${current ? ' is-current' : ''}`}>
      <div className="au-nr-card-media">
        {/* Same target as the headline link, so it stays out of the tab order. */}
        <StoryLink item={item} className="au-nr-card-shot" tabIndex={-1}>
          <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
        </StoryLink>
        {latest && <span className="au-nr-flag">Latest</span>}
        <button type="button" className="au-nr-zoom" onClick={() => onView(item)} aria-label={`View screenshot: ${item.headline}`}>
          <ExpandIcon />
        </button>
      </div>
      <div className="au-nr-card-body">
        <p className="au-nr-source">{item.source}</p>
        <h3 className="au-nr-card-title">
          <StoryLink item={item}>{item.headline}</StoryLink>
        </h3>
        {item.excerpt && <p className="au-nr-excerpt">{item.excerpt}</p>}
        <div className="au-nr-card-foot">
          <Meta item={item} />
          <ReadMore item={item} />
        </div>
      </div>
    </li>
  );
}

/** Full-size view of a story's image, like opening a press clipping. */
function StoryViewer({ item, onClose }: { item: PressItem | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (item && !dialog.open) dialog.showModal();
    if (!item && dialog.open) dialog.close();
  }, [item]);

  return (
    <dialog
      ref={ref}
      className="au-nr-viewer"
      aria-label={item?.headline ?? 'Story screenshot'}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop (the dialog itself, not its content) closes it.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {item && (
        <figure>
          <img src={item.image} alt={item.imageAlt} style={{ maxWidth: item.clipping?.scan ? undefined : item.clipping?.maxWidth, marginInline: 'auto' }} />
          <figcaption>
            <p className="au-nr-source">{item.source}</p>
            <p className="au-nr-viewer-title">{item.headline}</p>
            <Meta item={item} />
          </figcaption>
        </figure>
      )}
      <button type="button" className="au-nr-viewer-close" onClick={onClose} aria-label="Close">
        <CloseIcon />
      </button>
    </dialog>
  );
}

/**
 * /newsroom: every story newest first in one even grid, filterable by year
 * (tabs) and type. The newest carries a "Latest" tag; a story's photo opens
 * full size. Each story has an anchor (`#press-<id>`) so a card on the home
 * page opens straight onto it.
 */
export function NewsroomPage() {
  const current = useLocation().hash.slice(1);
  const [year, setYear] = useState(ALL);
  const [kind, setKind] = useState(ALL);
  const [viewing, setViewing] = useState<PressItem | null>(null);

  const years = useMemo(() => [ALL, ...new Set(pressByDate.map((item) => item.date.slice(0, 4)))], []);
  const kinds = useMemo(() => [ALL, ...new Set(pressByDate.map((item) => item.kind))], []);

  const latest = pressByDate[0];
  const stories = pressByDate.filter(
    (item) => (year === ALL || item.date.startsWith(year)) && (kind === ALL || item.kind === kind),
  );

  if (!latest) return null;

  return (
    <main className="au-page au-listing au-newsroom">
      <div className="au-wrap">
        <header className="au-ph">
          <div className="au-ph-top">
            <PageBackArrow />
            <span className="au-eyebrow">Newsroom</span>
          </div>
          <h1 className="au-ph-h1">
            Divine Vision <em>in the News.</em>
          </h1>
        </header>

        <div className="au-toolbar">
          <div className="au-tabs" role="group" aria-label="Filter stories by year">
            {years.map((label) => (
              <button
                key={label}
                type="button"
                className={label === year ? 'is-active' : undefined}
                aria-pressed={label === year}
                onClick={() => setYear(label)}
              >
                {label === ALL ? 'All years' : label}
              </button>
            ))}
          </div>
          <label className="au-nr-type">
            <span>Type</span>
            <select value={kind} onChange={(event) => setKind(event.target.value)}>
              {kinds.map((label) => (
                <option key={label} value={label}>
                  {label === ALL ? 'All types' : label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {stories.length > 0 ? (
          <ol className="au-nr-grid">
            {stories.map((item) => (
              <StoryCard
                key={item.id}
                item={item}
                current={pressAnchor(item) === current}
                latest={item.id === latest.id}
                onView={setViewing}
              />
            ))}
          </ol>
        ) : (
          <p className="au-nr-empty">No stories match these filters yet.</p>
        )}

        <MediaEnquiries />
      </div>

      <StoryViewer item={viewing} onClose={() => setViewing(null)} />
    </main>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { matchesBrochureQuery, portfolioBrochure, projectBrochures, type Brochure } from '../data/brochures';
import { formatFileSize } from '../utils/fileSize';
import '../styles/brochures.css';

/** From this many project brochures on, a search box helps find one. */
const SEARCH_FROM = 7;

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/** "PDF · 19.2 MB", kept on one line. */
function FileLine({ brochure }: { brochure: Brochure }) {
  return <span className="au-br-nowrap">PDF · {formatFileSize(brochure.sizeBytes)}</span>;
}

/**
 * Download (saves the PDF) and View (opens it in a new tab, which suits phones
 * better than a large download). Download shows "Started" once clicked, so a
 * second tap doesn't fetch the file again by mistake.
 */
function BrochureActions({
  brochure,
  name,
  started,
  onStart,
}: {
  brochure: Brochure;
  name: string;
  started: boolean;
  onStart: () => void;
}) {
  const size = formatFileSize(brochure.sizeBytes);
  return (
    <div className="au-br-actions">
      <a
        className={`au-br-dl${started ? ' is-started' : ''}`}
        href={brochure.href}
        download={brochure.fileName}
        onClick={onStart}
        aria-label={`${started ? 'Download started' : 'Download'}: ${name} brochure, PDF, ${size}`}
      >
        {started ? <CheckIcon /> : <DownloadIcon />}
        <span>{started ? 'Started' : 'Download'}</span>
      </a>
      <a
        className="au-br-view"
        href={brochure.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View the ${name} brochure in a new tab`}
      >
        View
      </a>
    </div>
  );
}

/**
 * The brochure library: a dialog where a visitor picks which brochure to get.
 * The group portfolio comes first, then a card per live project that has a
 * brochure (see projectBrochures), so a new project appears on its own.
 */
export function BrochureLibrary({ open, onClose }: { open: boolean; onClose: () => void }) {
  const uid = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [started, setStarted] = useState<ReadonlySet<string>>(() => new Set());

  // Open/close the native dialog with `open`, and lock the page behind it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    setQuery('');
    setStarted(new Set());
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('au-lock');
    return () => document.body.classList.remove('au-lock');
  }, [open]);

  const markStarted = (id: string) => {
    setStarted((current) => (current.has(id) ? current : new Set(current).add(id)));
  };

  const searchable = projectBrochures.length >= SEARCH_FROM;
  const shown = searchable ? projectBrochures.filter((item) => matchesBrochureQuery(item, query)) : projectBrochures;

  return (
    <dialog
      ref={dialogRef}
      className="au-br-dialog"
      aria-labelledby={`${uid}-title`}
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the <dialog> itself, outside the card.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="au-br-card">
        <div className="au-br-head">
          <div>
            <span className="au-eyebrow">Brochures</span>
            <h2 id={`${uid}-title`} className="au-br-title">
              Choose a brochure
            </h2>
            <p className="au-br-lead">Plot sizes, layouts, amenities and location, as a PDF.</p>
          </div>
          <button type="button" className="au-br-close" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <section className="au-br-feature" aria-labelledby={`${uid}-portfolio`}>
          <div className="au-br-feature-text">
            <span className="au-br-tag">Complete portfolio</span>
            <h3 id={`${uid}-portfolio`} className="au-br-feature-name">
              {portfolioBrochure.label}
            </h3>
            <p className="au-br-file">
              Every Divine Vision township in one brochure · <FileLine brochure={portfolioBrochure} />
            </p>
          </div>
          <BrochureActions
            brochure={portfolioBrochure}
            name={portfolioBrochure.label}
            started={started.has(portfolioBrochure.id)}
            onStart={() => markStarted(portfolioBrochure.id)}
          />
        </section>

        {projectBrochures.length > 0 && (
          <section className="au-br-projects" aria-labelledby={`${uid}-projects`}>
            <div className="au-br-projects-head">
              <h3 id={`${uid}-projects`} className="au-br-label">
                By project
              </h3>
              {searchable && (
                <input
                  type="search"
                  className="au-br-search"
                  placeholder="Search by project or town"
                  aria-label="Search brochures by project or town"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              )}
            </div>

            {shown.length > 0 ? (
              <ul className="au-br-list">
                {shown.map(({ township, brochure }) => (
                  <li key={brochure.id} className="au-br-item">
                    <div className="au-br-thumb">
                      <img src={township.image} alt="" loading="lazy" decoding="async" />
                    </div>
                    <div className="au-br-item-body">
                      <h4 className="au-br-name">{township.name}</h4>
                      <p className="au-br-place">{township.locality}</p>
                      <p className="au-br-file">
                        <FileLine brochure={brochure} />
                      </p>
                      <BrochureActions
                        brochure={brochure}
                        name={township.name}
                        started={started.has(brochure.id)}
                        onStart={() => markStarted(brochure.id)}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="au-br-empty" role="status">
                No project matches “{query.trim()}”.
              </p>
            )}
          </section>
        )}
      </div>
    </dialog>
  );
}

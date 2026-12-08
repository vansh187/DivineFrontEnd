import { useId } from 'react';

/**
 * The Divine Vision emblem — rising gold towers on a baseline. Gradient ids
 * are made unique per instance so several logos on one page (header, menu,
 * footer, intro) never share or clobber each other's <defs>.
 */
export function DvEmblem({ className }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const a = `dvA${uid}`;
  const b = `dvB${uid}`;
  const d = `dvD${uid}`;

  return (
    <svg viewBox="30 20 875 682" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={a} x1="0" y1="0" x2=".35" y2="1">
          <stop offset="0" stopColor="#B07A45" />
          <stop offset="1" stopColor="#F6D290" />
        </linearGradient>
        <linearGradient id={b} x1="0" y1=".2" x2="1" y2=".8">
          <stop offset="0" stopColor="#B07A45" />
          <stop offset=".55" stopColor="#D4A85E" />
          <stop offset="1" stopColor="#EAC970" />
        </linearGradient>
        <linearGradient id={d} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#AE7744" />
          <stop offset="1" stopColor="#F4E39D" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#D4B46E" strokeWidth="7" strokeLinecap="round">
        <path d="M151 480V695M172 462V695M193 447V695M214 430V695M235 413V695M502 28V459M516 38V472M537 55V493M557 73V513M578 93V534M598 112V553M621 130V695M641 150V695" />
      </g>
      <path fill={`url(#${a})`} d="M255 325L355 225V518L458 415V695H255Z" />
      <path fill={`url(#${b})`} d="M355 175L500 28V457L458 415V325L355 225Z" />
      {/* The light faces are the brand's warm beige (#F7F3EB), as in the approved artwork. */}
      <path fill="var(--facet,#F7F3EB)" d="M355 225L458 325V415L355 518Z M458 415L600 555V695H458Z" />
      <path fill={`url(#${d})`} d="M657 450L760 553V695H657Z" />
      <rect x="38" y="692" width="859" height="6" fill="#D4B46E" />
    </svg>
  );
}

/**
 * "SHAPING SPACES. ENRICHING LIVES." flanked by the two tapered gold rules,
 * exactly as it sits under the wordmark in the approved artwork.
 */
export function DvTagline() {
  return (
    <span className="dv-tagline" aria-hidden="true">
      <i className="dv-rule" />
      <i className="dv-tag" />
      <i className="dv-rule dv-rule--r" />
    </span>
  );
}

interface DivineVisionLogoProps {
  /**
   * Size of the lockup. Every variant uses the approved stacked composition:
   * emblem centred over the wordmark, tagline beneath.
   */
  variant?: 'nav' | 'footer' | 'menu';
  /** White wordmark and tagline for use on navy, photography or dark panels. */
  light?: boolean;
  /** Hide the "Shaping spaces. Enriching lives." tagline. */
  hideTagline?: boolean;
}

export function DivineVisionLogo({ variant = 'nav', light = false, hideTagline = false }: DivineVisionLogoProps) {
  const classes = ['dv-logo', `dv-logo--${variant}`, light ? 'dv-logo--light' : ''].filter(Boolean).join(' ');

  return (
    <span className={classes}>
      <span className="dv-logo__e">
        <DvEmblem />
      </span>
      <i className="dv-wm" role="img" aria-label="Divine Vision" />
      {hideTagline ? null : <DvTagline />}
    </span>
  );
}

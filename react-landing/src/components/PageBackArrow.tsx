import { useGoBack } from '../hooks/useGoBack';

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 10H4M9 5l-5 5 5 5" />
    </svg>
  );
}

/**
 * The small back arrow that sits beside a page's heading (styled by
 * listing.css). Goes to the previous page on this site, or to `fallback` when
 * this is the page the visitor arrived on (opened directly, or from a search
 * result or another site), so it never takes them off the site.
 */
export function PageBackArrow({ fallback = '/' }: { fallback?: string }) {
  const goBack = useGoBack(fallback);
  return (
    <button
      type="button"
      className="au-page-back"
      aria-label="Go back"
      title="Back"
      onClick={goBack}
    >
      <ArrowLeftIcon />
    </button>
  );
}

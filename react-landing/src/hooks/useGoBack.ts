import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Steps back to the previous page on this site, or goes to `fallback` when
 * there isn't one (the page was opened directly, or from a search result or
 * another site), so a back control never takes the visitor off the site.
 *
 * Reads the position the router keeps in the history entry. It is still 0 after
 * a redirect (<Navigate replace>), unlike `location.key`, which changes.
 */
export function useGoBack(fallback = '/') {
  const navigate = useNavigate();
  return useCallback(() => {
    const { idx } = (window.history.state ?? {}) as { idx?: number };
    if (idx && idx > 0) navigate(-1);
    else navigate(fallback);
  }, [navigate, fallback]);
}

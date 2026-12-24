import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useScrolled } from '../hooks/useScrolled';
import { projectMenuLinks, type HeaderMenuLink } from '../data/navigation';
import { prefetchRouteAssets } from '../utils/routePreload';
import { isModifiedClick, scrollToSection } from '../utils/scrollToSection';
import { normalizePath } from '../utils/normalizePath';
import { LoginMenu } from './LoginMenu';
import { DivineVisionLogo } from './DivineVisionLogo';
import { FullScreenMenu } from './FullScreenMenu';
import { BrochureLibrary } from './BrochureLibrary';

type NavbarProps = {
  onBookVisit?: () => void;
  /** Home and Our Company: the bar sits transparent over the page top until scrolled. */
  transparentOnTop?: boolean;
};

function ChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z" />
    </svg>
  );
}

/** A header item that opens a panel of links on hover or keyboard focus. */
function HeaderDropdown({ label, links, pathname }: { label: string; links: HeaderMenuLink[]; pathname: string }) {
  return (
    <div className="au-gh-dd">
      <button type="button" aria-haspopup="true">
        <span>{label}</span> <ChevronDown />
      </button>
      <div className="au-gh-drop">
        {links.map((link) => {
          const [path, section] = link.href.split('#');
          const route = path || '/';
          return (
            <Link
              key={link.href}
              to={link.href}
              onMouseEnter={() => prefetchRouteAssets(route)}
              onFocus={() => prefetchRouteAssets(route)}
              onClick={(event) => {
                if (isModifiedClick(event)) return;
                // Drop focus so :focus-within doesn't hold the panel open after navigating.
                event.currentTarget.blur();
                // Already on the page: scroll smoothly instead of jumping.
                if (section && route === pathname && scrollToSection(section)) event.preventDefault();
              }}
            >
              <b>{link.label}</b>
              {link.note && <small>{link.note}</small>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function Navbar({ onBookVisit, transparentOnTop = false }: NavbarProps) {
  const { pathname } = useLocation();
  const scrolled = useScrolled(30);
  const solid = !transparentOnTop || scrolled;
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [brochuresOpen, setBrochuresOpen] = useState(false);

  // A route change (from any link, including the menu's own) always closes it,
  // and the brochure library with it.
  useEffect(() => {
    setMenuOpen(false);
    setBrochuresOpen(false);
  }, [pathname]);

  return (
    <>
      <header className={`au-gh${solid ? ' is-solid' : ''}`}>
        <div className="au-gh-in">
          <Link to="/" aria-label="Divine Vision home" className="au-gh-logo">
            <DivineVisionLogo />
          </Link>

          <nav className="au-gh-links" aria-label="Primary">
            <HeaderDropdown label="Our Projects" links={projectMenuLinks} pathname={pathname} />

            <Link
              to="/careers"
              className="au-gh-link"
              aria-current={normalizePath(pathname) === '/careers' ? 'page' : undefined}
              onMouseEnter={() => prefetchRouteAssets('/careers')}
              onFocus={() => prefetchRouteAssets('/careers')}
            >
              Careers
            </Link>

            <button type="button" className="au-gh-link" onClick={onBookVisit}>
              <PhoneIcon />
              <span>Get In Touch</span>
            </button>

            <span className="au-gh-tools">
              <LoginMenu />
            </span>

            <button
              ref={burgerRef}
              type="button"
              className="au-gh-burger"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="au-fm"
              onClick={() => setMenuOpen(true)}
            >
              <i />
              <i />
            </button>
          </nav>
        </div>
      </header>

      <FullScreenMenu
        open={menuOpen}
        onClose={closeMenu}
        onBookVisit={onBookVisit}
        onBrochures={() => setBrochuresOpen(true)}
        returnFocusRef={burgerRef}
      />
      <BrochureLibrary open={brochuresOpen} onClose={() => setBrochuresOpen(false)} />
    </>
  );
}

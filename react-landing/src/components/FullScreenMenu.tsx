import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fullMenu, type MenuLink } from '../data/navigation';
import { contact, socialLinks } from '../data/contact';
import { useAuth } from '../hooks/useAuth';
import { prefetchRouteAssets } from '../utils/routePreload';
import { isModifiedClick, scrollToSection } from '../utils/scrollToSection';
import { DivineVisionLogo } from './DivineVisionLogo';
import { socialIconById } from './SocialIcons';

interface FullScreenMenuProps {
  open: boolean;
  onClose: () => void;
  onBookVisit?: () => void;
  /** Opens the brochure library ("Download Brochure"). */
  onBrochures?: () => void;
  /** Element to hand focus back to once the menu closes (the burger). */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const roleHome = { customer: '/customer', broker: '/broker' } as const;

/** The one photo on the menu's left: the office reception, under the Divine Vision wall logo. */
const MENU_PHOTO = '/about/office-reception.jpg';

/** How long the pointer must rest, without moving, on a section before it
 *  opens. Every movement restarts the wait, so gliding over other sections on
 *  the way to a sub-link never switches away from the open one. */
const HOVER_DELAY = 180;

/**
 * Split-screen site menu: the reception photo on the left, the section list
 * and its sub-links on the right. Below 980px the photo is dropped and
 * sub-links expand under their section. Each section's sub-links sit right
 * after it in the document, so keyboard focus moves from one to the other.
 */
export function FullScreenMenu({ open, onClose, onBookVisit, onBrochures, returnFocusRef }: FullScreenMenuProps) {
  const [active, setActive] = useState(0);
  // Don't download the menu photo until someone actually opens the menu.
  const [hasOpened, setHasOpened] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { session, openModal } = useAuth();
  const mainRef = useRef<HTMLUListElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  // Where the open section's sub-links start, so they sit level with it.
  const [subTop, setSubTop] = useState(0);

  // A click or keyboard focus opens a section at once; hovering waits until the pointer rests.
  const activateNow = (index: number) => {
    window.clearTimeout(hoverTimer.current);
    setActive(index);
  };
  const activateOnHover = (index: number) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setActive(index), HOVER_DELAY);
  };
  const cancelHover = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Line the open section's sub-links up with its own row (kept within the
  // list's height), so the pointer can move straight across to them.
  useLayoutEffect(() => {
    const place = () => {
      const main = mainRef.current;
      const item = main?.children[active] as HTMLElement | undefined;
      const sub = item?.querySelector<HTMLElement>('.au-fm-sub');
      if (!main || !item || !sub) return;
      setSubTop(Math.max(0, Math.min(item.offsetTop, main.offsetHeight - sub.offsetHeight)));
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active, hasOpened]);

  useEffect(() => {
    if (!open) return;
    setHasOpened(true);
    document.body.classList.add('au-lock');
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 400);
    const returnTo = returnFocusRef?.current;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a, button')).filter(
        (el) => el.offsetParent !== null,
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        last?.focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === last) {
        first?.focus();
        event.preventDefault();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('au-lock');
      returnTo?.focus({ preventScroll: true });
    };
  }, [open, onClose, returnFocusRef]);

  const perform = (link: MenuLink) => {
    if ('href' in link) {
      onClose();
      // Same-page section links scroll smoothly; everything else is a route change.
      const [path, hash] = link.href.split('#');
      if (hash && (path || '/') === pathname && scrollToSection(hash)) return;
      navigate(link.href);
    } else if ('action' in link) {
      onClose();
      if (link.action === 'book-visit') {
        onBookVisit?.();
      } else if (link.action === 'brochures') {
        onBrochures?.();
      } else if (session) {
        navigate(roleHome[session.role]);
      } else {
        openModal('signin');
      }
    }
  };

  const renderLink = (
    link: MenuLink,
    extra?: { className?: string; style?: CSSProperties; onActivate?: () => void; onHover?: () => void },
  ) => {
    if ('href' in link) {
      return (
        <a
          href={link.href}
          className={extra?.className}
          style={extra?.style}
          onClick={(event) => {
            // Leave "open in a new tab" clicks to the browser; the menu stays open.
            if (isModifiedClick(event)) return;
            event.preventDefault();
            perform(link);
          }}
          onMouseEnter={() => {
            extra?.onHover?.();
            prefetchRouteAssets(link.href.split('#')[0] || '/');
          }}
          onMouseMove={extra?.onHover}
          onMouseLeave={extra?.onHover ? cancelHover : undefined}
          onFocus={extra?.onActivate}
        >
          {link.label}
        </a>
      );
    }
    return (
      <button
        type="button"
        className={extra?.className}
        style={extra?.style}
        onClick={() => perform(link)}
        onMouseEnter={extra?.onHover}
        onMouseMove={extra?.onHover}
        onMouseLeave={extra?.onHover ? cancelHover : undefined}
        onFocus={extra?.onActivate}
      >
        {session && link.action === 'sign-in' ? 'My Dashboard' : link.label}
      </button>
    );
  };

  return (
    // data-lenis-prevent: the page's smooth scrolling ignores the wheel anywhere over the menu.
    <div id="au-fm" className={`au-fm${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open} data-lenis-prevent>
      <div className="au-fm-img" aria-hidden="true">
        {hasOpened && <img className="au-fm-photo" src={MENU_PHOTO} alt="" decoding="async" />}
      </div>

      <aside
        ref={panelRef}
        className="au-fm-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <button ref={closeRef} type="button" className="au-fm-x" aria-label="Close menu" onClick={onClose} />

        <div className="au-fm-logo">
          <DivineVisionLogo variant="menu" />
        </div>

        <div className="au-fm-cols">
          <ul ref={mainRef} className="au-fm-main">
            {fullMenu.map((item, index) => {
              const isOn = index === active;
              const style = { transitionDelay: open ? `${0.35 + index * 0.05}s` : '0s' };
              const activate = () => activateNow(index);
              const hover = () => activateOnHover(index);
              return (
                <li key={item.label}>
                  {item.subs?.length ? (
                    <button
                      type="button"
                      className={isOn ? 'is-on' : ''}
                      style={style}
                      aria-expanded={isOn}
                      onMouseEnter={hover}
                      onMouseMove={hover}
                      onMouseLeave={cancelHover}
                      onFocus={activate}
                      onClick={activate}
                    >
                      {item.label}
                    </button>
                  ) : item.link ? (
                    renderLink(item.link, { className: isOn ? 'is-on' : '', style, onActivate: activate, onHover: hover })
                  ) : null}
                  {/* Beside the sections on desktop, right under their item on phones. */}
                  {item.subs?.length ? (
                    <ul
                      className={`au-fm-sub${isOn ? ' is-on' : ''}`}
                      style={isOn ? { top: subTop } : undefined}
                      onMouseEnter={cancelHover}
                    >
                      {item.subs.map((sub) => (
                        <li key={sub.label}>{renderLink(sub)}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="au-fm-foot">
          <div className="au-fm-soc">
            {socialLinks.map((social) => {
              const Icon = socialIconById[social.id];
              return (
                <a key={social.id} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label}>
                  {Icon && <Icon width={20} height={20} />}
                </a>
              );
            })}
          </div>
          <div className="au-fm-ct">
            <a href={contact.phoneHref}>{contact.phone}</a> · <a href={contact.emailHref}>{contact.email}</a>
          </div>
          <button
            type="button"
            className="au-btn au-btn-primary"
            style={{ padding: '14px 22px' }}
            onClick={() => {
              onClose();
              onBookVisit?.();
            }}
          >
            Book a visit
          </button>
        </div>
      </aside>
    </div>
  );
}

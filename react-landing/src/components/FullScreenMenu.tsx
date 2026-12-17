import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fullMenu, type MenuLink } from '../data/navigation';
import { contact, socialLinks } from '../data/contact';
import { useAuth } from '../hooks/useAuth';
import { prefetchRouteAssets } from '../utils/routePreload';
import { scrollToSection } from '../utils/scrollToSection';
import { DivineVisionLogo } from './DivineVisionLogo';
import { socialIconById } from './SocialIcons';

interface FullScreenMenuProps {
  open: boolean;
  onClose: () => void;
  onBookVisit?: () => void;
  /** Element to hand focus back to once the menu closes (the burger). */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const roleHome = { customer: '/customer', broker: '/broker' } as const;

/**
 * Split-screen site menu: a photograph on the left that follows whichever
 * section is hovered, the section list and its sub-links on the right.
 * Below 980px the photo is dropped and sub-links expand under their section.
 */
export function FullScreenMenu({ open, onClose, onBookVisit, returnFocusRef }: FullScreenMenuProps) {
  const [active, setActive] = useState(0);
  // Don't download eight full-bleed photos until someone actually opens the menu.
  const [hasOpened, setHasOpened] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { session, openModal } = useAuth();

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
      } else if (session) {
        navigate(roleHome[session.role]);
      } else {
        openModal('signin');
      }
    }
  };

  const renderLink = (link: MenuLink, extra?: { className?: string; style?: CSSProperties; onActivate?: () => void }) => {
    if ('download' in link) {
      return (
        <a
          href={link.download}
          download={link.fileName}
          className={extra?.className}
          style={extra?.style}
          onClick={onClose}
          onMouseEnter={extra?.onActivate}
          onFocus={extra?.onActivate}
        >
          {link.label}
        </a>
      );
    }
    if ('href' in link) {
      return (
        <a
          href={link.href}
          className={extra?.className}
          style={extra?.style}
          onClick={(event) => {
            event.preventDefault();
            perform(link);
          }}
          onMouseEnter={() => {
            extra?.onActivate?.();
            prefetchRouteAssets(link.href.split('#')[0] || '/');
          }}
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
        onMouseEnter={extra?.onActivate}
        onFocus={extra?.onActivate}
      >
        {session && link.action === 'sign-in' ? 'My Dashboard' : link.label}
      </button>
    );
  };

  return (
    <div id="au-fm" className={`au-fm${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="au-fm-img" aria-hidden="true">
        {hasOpened &&
          // Each slide: a blurred copy filling the panel, and the photo itself
          // framed near its own size so small photos never look pixelated.
          fullMenu.map((item, index) => (
            <span key={item.label} className={`au-fm-slide${index === active ? ' is-on' : ''}`}>
              <img className="au-fm-bg" src={item.image} alt="" decoding="async" />
              <img className="au-fm-photo" src={item.image} alt="" decoding="async" />
            </span>
          ))}
      </div>

      <aside
        ref={panelRef}
        className="au-fm-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        data-lenis-prevent
      >
        <button ref={closeRef} type="button" className="au-fm-x" aria-label="Close menu" onClick={onClose} />

        <div className="au-fm-logo">
          <DivineVisionLogo variant="menu" />
        </div>

        <div className="au-fm-cols">
          <ul className="au-fm-main">
            {fullMenu.map((item, index) => {
              const isOn = index === active;
              const style = { transitionDelay: open ? `${0.35 + index * 0.05}s` : '0s' };
              const activate = () => setActive(index);
              return (
                <li key={item.label}>
                  {item.subs?.length ? (
                    <button
                      type="button"
                      className={isOn ? 'is-on' : ''}
                      style={style}
                      aria-expanded={isOn}
                      onMouseEnter={activate}
                      onFocus={activate}
                      onClick={activate}
                    >
                      {item.label}
                    </button>
                  ) : item.link ? (
                    renderLink(item.link, { className: isOn ? 'is-on' : '', style, onActivate: activate })
                  ) : null}
                  {/* Phones: the sub-options open right under their item
                      (the side column is hidden there). */}
                  {item.subs?.length ? (
                    <ul className={`au-fm-inline${isOn ? ' is-on' : ''}`}>
                      {item.subs.map((sub) => (
                        <li key={sub.label}>{renderLink(sub)}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div className="au-fm-sub">
            {fullMenu.map((item, index) => (
              <ul key={item.label} className={index === active ? 'is-on' : ''}>
                {item.subs?.map((sub) => <li key={sub.label}>{renderLink(sub)}</li>)}
              </ul>
            ))}
          </div>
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

import { Link } from 'react-router-dom';
import { navLinks } from '../data/navigation';
import { contact, socialLinks } from '../data/contact';
import { company } from '../data/company';
import { getGoogleMapsSearchHref, siteMapLocations } from '../data/mapLocations';
import { useAuth, getDisplayName } from '../hooks/useAuth';
import { prefetchRouteAssets } from '../utils/routePreload';
import { DivineVisionLogo } from './DivineVisionLogo';
import { socialIconById } from './SocialIcons';

const whatsappHref = `https://wa.me/${contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
  'Hi Divine Vision, I need help with property details.',
)}`;

export function Footer() {
  const year = new Date().getFullYear();
  const { session, logout, openModal } = useAuth();

  return (
    <footer className="relative border-t border-hairline-dark bg-chrome px-6 pb-8 pt-12 sm:px-10">
      {/* Soft lip shadow so the cream section above doesn't cut straight into solid green. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 -translate-y-full bg-gradient-to-t from-black/12 to-transparent" />

      <div className="grid grid-cols-1 gap-8 border-b border-hairline-dark pb-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div>
          <Link
            to="/"
            aria-label="Divine Vision home"
            className="inline-flex max-w-full"
          >
            <DivineVisionLogo variant="footer" />
          </Link>
          <p className="mt-3.5 max-w-[28ch] text-sm text-white/70">{company.tagline}</p>

          <div className="mt-5 flex items-center gap-2.5">
            {socialLinks.map((social) => {
              const Icon = socialIconById[social.id];
              return (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/22 text-white/75 transition-colors hover:border-terracotta-light hover:text-terracotta-light"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                </a>
              );
            })}
          </div>
        </div>

        <div className="sm:border-l sm:border-white/10 sm:pl-6 lg:pl-8">
          <h5 className="eyebrow-label mb-3.5 block text-terracotta-light">Explore</h5>
          <ul className="flex flex-col gap-2.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link to={link.href} className="text-sm text-white/70 transition-colors hover:text-terracotta-light">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="sm:pl-6 lg:border-l lg:border-white/10 lg:pl-8">
          <h5 className="eyebrow-label mb-3.5 block text-terracotta-light">Account</h5>
          <ul className="flex flex-col gap-2.5">
            {session ? (
              <>
                <li className="text-sm text-white/70">
                  Signed in as {getDisplayName(session)}
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => logout({ clearDocsCache: true, userInitiated: true })}
                    className="text-sm text-white/70 transition-colors hover:text-terracotta-light"
                  >
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <button
                    type="button"
                    onClick={() => openModal('signin')}
                    className="text-sm text-white/70 transition-colors hover:text-terracotta-light"
                  >
                    Sign in
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openModal('signup')}
                    className="text-sm text-white/70 transition-colors hover:text-terracotta-light"
                  >
                    Create account
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="sm:border-l sm:border-white/10 sm:pl-6 lg:pl-8">
          <h5 className="eyebrow-label mb-3.5 block text-terracotta-light">Contact</h5>
          <ul className="flex flex-col gap-2.5">
            <li>
              <a href={contact.phoneHref} className="text-sm text-white/70 transition-colors hover:text-terracotta-light">
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={contact.emailHref} className="text-sm text-white/70 transition-colors hover:text-terracotta-light">
                {contact.email}
              </a>
            </li>
            <li>
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="text-sm text-white/70 transition-colors hover:text-terracotta-light">
                Chat on WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <div className="sm:pl-6 lg:border-l lg:border-white/10 lg:pl-8">
          <h5 className="eyebrow-label mb-3.5 block text-terracotta-light">Where we build</h5>
          <ul className="flex flex-col gap-2.5">
            {siteMapLocations.map((location) => (
              <li key={location.label}>
                <a
                  href={getGoogleMapsSearchHref(location.query)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-white/70 transition-colors hover:text-terracotta-light"
                >
                  {location.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-b border-hairline-dark pb-6 sm:justify-start">
        <Link
          to="/privacy-policy"
          onMouseEnter={() => prefetchRouteAssets('/privacy-policy')}
          onFocus={() => prefetchRouteAssets('/privacy-policy')}
          onTouchStart={() => prefetchRouteAssets('/privacy-policy')}
          className="eyebrow-label text-[10px] text-white/60 transition-colors hover:text-terracotta-light"
        >
          Privacy Policy
        </Link>
        <Link
          to="/terms-conditions"
          onMouseEnter={() => prefetchRouteAssets('/terms-conditions')}
          onFocus={() => prefetchRouteAssets('/terms-conditions')}
          onTouchStart={() => prefetchRouteAssets('/terms-conditions')}
          className="eyebrow-label text-[10px] text-white/60 transition-colors hover:text-terracotta-light"
        >
          Terms &amp; Conditions
        </Link>
        <Link
          to="/faq"
          onMouseEnter={() => prefetchRouteAssets('/faq')}
          onFocus={() => prefetchRouteAssets('/faq')}
          onTouchStart={() => prefetchRouteAssets('/faq')}
          className="eyebrow-label text-[10px] text-white/60 transition-colors hover:text-terracotta-light"
        >
          FAQs
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap justify-between gap-4">
        <a
          href="https://www.webneststudio.co.in"
          target="_blank"
          rel="noreferrer"
          className="eyebrow-label text-[10px] text-white/55 transition-colors hover:text-terracotta-light"
        >
          Built by WebNest Studio
        </a>
        <div className="eyebrow-label text-[10px] text-white/55">
          {company.legalName} · Est. {company.foundedYear}
        </div>
        <div className="eyebrow-label text-[10px] text-white/55">
          {company.compliance.join(' · ')}
        </div>
        <div className="eyebrow-label text-[10px] text-white/55">
          © {year} All rights reserved.
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';
import { contact, socialLinks } from '../data/contact';
import { company } from '../data/company';
import { liveTownships } from '../data/liveTownships';
import { footerLocations, getGoogleMapsSearchHref } from '../data/mapLocations';
import { useAuth, getDisplayName } from '../hooks/useAuth';
import { prefetchRouteAssets } from '../utils/routePreload';
import { DivineVisionLogo } from './DivineVisionLogo';
import { socialIconById } from './SocialIcons';

const whatsappHref = `https://wa.me/${contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
  'Hi Divine Vision, I need help with property details.',
)}`;

const exploreLinks = [
  ...liveTownships.map((t) => ({ label: t.name, href: t.href })),
  { label: 'All Residences', href: '/residences' },
  { label: 'Our Work', href: '/our-work' },
  { label: 'Our Story', href: '/our-story' },
  { label: 'Careers', href: '/careers' },
];

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-conditions' },
  { label: 'FAQs', href: '/faq' },
];

function prefetchProps(href: string) {
  return {
    onMouseEnter: () => prefetchRouteAssets(href),
    onFocus: () => prefetchRouteAssets(href),
    onTouchStart: () => prefetchRouteAssets(href),
  };
}

export function Footer() {
  const year = new Date().getFullYear();
  const { session, logout, openModal } = useAuth();

  return (
    <footer className="au-footer">
      <div className="au-wrap">
        <div className="au-f-grid">
          <div className="au-f-brand">
            <Link to="/" aria-label="Divine Vision home" className="inline-flex">
              <DivineVisionLogo variant="footer" light />
            </Link>
            <p>{company.tagline}</p>
            <div className="au-f-soc">
              {socialLinks.map((social) => {
                const Icon = socialIconById[social.id];
                return (
                  <a key={social.id} href={social.href} target="_blank" rel="noreferrer" aria-label={social.label}>
                    {Icon && <Icon width={17} height={17} />}
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h5>Explore</h5>
            {exploreLinks.map((link) => (
              <Link key={link.href} to={link.href} {...prefetchProps(link.href)}>
                {link.label}
              </Link>
            ))}
          </div>

          <div>
            <h5>Where we build</h5>
            {footerLocations.map((location) => (
              <a key={location.label} href={getGoogleMapsSearchHref(location.query)} target="_blank" rel="noreferrer">
                {location.label}
              </a>
            ))}
          </div>

          <div>
            <h5>Contact</h5>
            <a href={contact.phoneHref}>{contact.phone}</a>
            <a href={contact.emailHref} className="au-f-email">
              {contact.email}
            </a>
            <a href={whatsappHref} target="_blank" rel="noreferrer">
              Chat on WhatsApp
            </a>
          </div>

          <div>
            <h5>Account</h5>
            {session ? (
              <>
                <p>Signed in as {getDisplayName(session)}</p>
                <button type="button" onClick={() => logout({ clearDocsCache: true })}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => openModal('signin')}>
                  Sign in
                </button>
                <button type="button" onClick={() => openModal('signup')}>
                  Create account
                </button>
              </>
            )}
          </div>
        </div>

        <div className="au-legal">
          <span>
            © {year} {company.legalName} · Est. {company.foundedYear} · {company.compliance.join(' · ')}
          </span>
          <nav aria-label="Legal">
            {legalLinks.map((link) => (
              <Link key={link.href} to={link.href} {...prefetchProps(link.href)}>
                {link.label}
              </Link>
            ))}
            <a href="https://www.webneststudio.co.in" target="_blank" rel="noreferrer">
              Built by WebNest Studio
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

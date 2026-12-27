import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import { journeyStops } from '../data/journeyStops';
import { townshipLocations } from '../data/locationConnectivity';
import { ConnectivityList } from '../components/ConnectivityList';
import { getProjectDetail } from '../data/projectDetails';
import { siteProgressGalleryFor } from '../data/siteProgressGallery';
import { contact } from '../data/contact';
import { brochureByTownshipId } from '../data/brochures';
import { formatFileSize } from '../utils/fileSize';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import type { SiteOutletContext } from '../components/SiteLayout';
import '../styles/projectDetail.css';

function DownloadIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * One township's page (/residences/:id): a full-screen opening with its name
 * and actions, then the overview (every figure), amenities, location, photos from the site, and
 * a closing band to book a visit, call or take the brochure.
 */
export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { onBookVisit } = useOutletContext<SiteOutletContext>();

  const township = journeyStops.find((stop) => stop.id === id);
  const location = townshipLocations.find((item) => item.id === id);
  const detail = getProjectDetail(id ?? '');

  if (!township || !detail) {
    return <Navigate to="/residences" replace />;
  }

  const name = `${township.heading} ${township.headingEmphasis}`;

  const mapSrc = location
    ? `https://www.google.com/maps?q=${encodeURIComponent(location.mapQuery)}&output=embed`
    : undefined;
  const [featuredPhoto, ...photos] = siteProgressGalleryFor(detail.id);
  const brochure = brochureByTownshipId[detail.id];

  return (
    <main className="au-pd">
      {/* ── Opening ─────────────────────────────────────────────────────── */}
      <header className="au-pd-hero">
        <img className="au-pd-hero-img" src={township.image.src} alt={township.image.alt} fetchPriority="high" />
        <div className="au-pd-hero-shade" aria-hidden="true" />
        <div className="au-pd-hero-in au-wrap">
          <div className="au-pd-hero-top">
            <Link to="/residences" className="au-pd-back">
              ← All projects
            </Link>
          </div>

          <div className="au-pd-hero-copy">
            <p className="au-pd-hero-eyebrow">
              <span className="au-pd-status">Ongoing</span>
              <span>{detail.locality}</span>
            </p>
            <h1 className="au-pd-hero-title">{name}</h1>
            {township.reraId && <p className="au-pd-rera">RERA {township.reraId}</p>}
            <div className="au-pd-hero-actions">
              <button type="button" className="au-btn au-pd-btn-light" onClick={onBookVisit}>
                Book a site visit <ArrowRight />
              </button>
              {brochure && (
                <a className="au-btn au-pd-btn-ghost" href={brochure.href} download={brochure.fileName}>
                  Brochure <DownloadIcon />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Overview ────────────────────────────────────────────────────── */}
      <section className="au-pd-section" aria-labelledby="pd-overview-title">
        <AuReveal className="au-wrap au-pd-overview">
          <div>
            <span className="au-eyebrow">Overview</span>
            <h2 className="au-h2" id="pd-overview-title">
              {name}
            </h2>
            <p className="au-pd-lead">{township.description}</p>
          </div>
          <dl className="au-pd-specs">
            <div>
              <dt>Location</dt>
              <dd>{location?.subtitle ?? detail.locality}</dd>
            </div>
            {detail.specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
            <div>
              <dt>Status</dt>
              <dd>Ongoing</dd>
            </div>
          </dl>
        </AuReveal>
      </section>

      {/* ── Amenities ───────────────────────────────────────────────────── */}
      {detail.amenities.length > 0 && (
        <section className="au-pd-section au-pd-tint" aria-labelledby="pd-amenities-title">
          <div className="au-wrap">
            <AuReveal className="au-pd-head">
              <span className="au-eyebrow">Inside the township</span>
              <h2 className="au-h2" id="pd-amenities-title">
                Amenities
              </h2>
            </AuReveal>
            <AuReveal className="au-pd-amenities">
              <ol>
                {detail.amenities.map((amenity, index) => (
                  <li key={amenity}>
                    <span className="au-pd-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="au-item">{amenity}</span>
                  </li>
                ))}
              </ol>
            </AuReveal>
          </div>
        </section>
      )}

      {/* ── Location ────────────────────────────────────────────────────── */}
      {location && (
        <section className="au-pd-section" aria-labelledby="pd-location-title">
          <div className="au-wrap au-pd-location">
            <AuReveal>
              <span className="au-eyebrow">Location</span>
              <h2 className="au-h2" id="pd-location-title">
                Location &amp; connectivity
              </h2>
              <p className="au-sub au-pd-sub">{location.subtitle}</p>
              <ConnectivityList items={location.connectivity} className="mt-6" />
              <p className="au-pd-note">
                Drive times are estimates for reference only — confirm exact routes with the sales desk.
              </p>
            </AuReveal>
            {mapSrc && (
              <AuReveal className="au-pd-map">
                <iframe
                  title={`${name} location`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </AuReveal>
            )}
          </div>
        </section>
      )}

      {/* ── On site today ───────────────────────────────────────────────── */}
      {featuredPhoto && (
        <section className="au-pd-section au-pd-tint" aria-labelledby="pd-work-title">
          <div className="au-wrap">
            <AuReveal className="au-pd-head">
              <span className="au-eyebrow">Our work</span>
              <h2 className="au-h2" id="pd-work-title">
                Real ground, real township.
              </h2>
            </AuReveal>

            <div className="au-pd-gallery">
              <AuReveal as="figure" className="au-pd-shot is-featured">
                <img src={featuredPhoto.src} alt={featuredPhoto.alt} loading="lazy" decoding="async" />
                <figcaption>
                  <span className="au-pd-shot-label">{featuredPhoto.label}</span>
                  <span className="au-pd-shot-title">{featuredPhoto.title}</span>
                  <span className="au-pd-shot-note">{featuredPhoto.note}</span>
                </figcaption>
              </AuReveal>
              {photos.map((photo) => (
                <AuReveal as="figure" key={photo.src} className="au-pd-shot">
                  <div className="au-pd-shot-media">
                    <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />
                    <span className="au-pd-shot-tag">{photo.label}</span>
                  </div>
                  <figcaption>
                    <span className="au-item">{photo.title}</span>
                    <span className="au-pd-shot-note">{photo.note}</span>
                  </figcaption>
                </AuReveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Closing: the home page's site-visit panel, for this township ─── */}
      <section className="au-pd-section" aria-labelledby="pd-visit-title">
        <AuReveal>
          <div className="au-cta">
            <div className="au-cta-bg" aria-hidden="true">
              <img src="/stories/drone-park-poster.jpg" alt="" loading="lazy" decoding="async" />
            </div>
            <div className="au-wrap">
              <span className="au-eyebrow">Visit {name}</span>
              <h2 id="pd-visit-title">Book a site visit</h2>
              <p className="au-cta-sub">Walk the layout in person and see the plots still open.</p>
              <div className="au-cta-actions">
                <button type="button" className="au-btn au-btn-line" onClick={onBookVisit}>
                  Plan my visit
                </button>
                <a className="au-btn au-btn-line" href={contact.phoneHref}>
                  Call {contact.phone}
                </a>
                {brochure && (
                  <a
                    className="au-btn au-btn-line"
                    href={brochure.href}
                    download={brochure.fileName}
                    title={`PDF · ${formatFileSize(brochure.sizeBytes)}`}
                  >
                    Download brochure
                  </a>
                )}
              </div>
            </div>
          </div>
        </AuReveal>
      </section>
    </main>
  );
}

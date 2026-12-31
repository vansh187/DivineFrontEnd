import type { ReactNode } from 'react';
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import { journeyStops } from '../data/journeyStops';
import { townshipLocations } from '../data/locationConnectivity';
import { ConnectivityList } from '../components/ConnectivityList';
import { AmenityIcon } from '../components/AmenityIcon';
import { getProjectDetail, type HighlightIcon } from '../data/projectDetails';
import { siteProgressGalleryFor } from '../data/siteProgressGallery';
import { contact } from '../data/contact';
import { yearsInOperation } from '../data/company';
import { brochureByTownshipId } from '../data/brochures';
import { formatFileSize } from '../utils/fileSize';
import { SITE_ORIGIN } from '../utils/pageMeta';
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

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const highlightIcons: Record<HighlightIcon, ReactNode> = {
  highway: <path d="M8 3 5 21M16 3l3 18M12 4v3M12 10.5v3M12 17v3" />,
  road: (
    <>
      <path d="M3 12h18M3 7h18M3 17h18" />
      <path d="M7 7v10M17 7v10" />
    </>
  ),
  club: (
    <>
      <path d="M3 21h18M5 21V9l7-5 7 5v12" />
      <path d="M9.5 21v-5h5v5M9 11.5h6" />
    </>
  ),
  sport: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M4.5 8.5c3 1.5 4.5 4 4.5 7.5M19.5 15.5c-3-1.5-4.5-4-4.5-7.5" />
    </>
  ),
  park: (
    <>
      <path d="M12 21v-6M12 15c-3.6 0-6-2.3-6-5.4C6 6.4 8.7 3 12 3s6 3.4 6 6.6C18 12.7 15.6 15 12 15z" />
      <path d="M4 21h16" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z" />
      <path d="m8.8 12.2 2.3 2.3 4.3-4.6" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20" />
    </>
  ),
  industry: (
    <>
      <path d="M3 21V10l5 3.2V10l5 3.2V6h3l1 15" />
      <path d="M3 21h18M6.5 17h1.5M10.5 17H12" />
    </>
  ),
};

function Highlight({ icon }: { icon: HighlightIcon }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {highlightIcons[icon]}
    </svg>
  );
}

/**
 * One township's page (/residences/:id): a full-screen opening with its name
 * and actions and a strip of its key figures, then the overview, and, where
 * the project has long-form content (`story` in data/projectDetails.ts), its
 * highlights, plots and masterplan, amenities, location, photos
 * from the site, the developer, questions and answers, and a closing band to
 * book a visit, call or take the brochure.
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
  const story = detail.story;

  const mapSrc = location
    ? `https://www.google.com/maps?q=${encodeURIComponent(location.mapQuery)}&output=embed`
    : undefined;
  const [featuredPhoto, ...photos] = siteProgressGalleryFor(detail.id);
  const brochure = brochureByTownshipId[detail.id];
  // The hero strip: every figure but the RERA number, which the opening already shows.
  const keyFigures = [
    ...detail.specs.filter((spec) => spec.label !== 'RERA no.'),
    { label: 'Status', value: 'Ongoing' },
  ];

  // For search engines: the questions and answers, and where the page sits on the site.
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Our Projects', item: `${SITE_ORIGIN}/residences` },
          { '@type': 'ListItem', position: 3, name, item: `${SITE_ORIGIN}/residences/${detail.id}` },
        ],
      },
      ...(story
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: story.faqs.map(({ q, a }) => ({
                '@type': 'Question',
                name: q,
                acceptedAnswer: { '@type': 'Answer', text: a },
              })),
            },
          ]
        : []),
    ],
  };

  const brochureLink = (className: string, label: ReactNode) =>
    brochure && (
      <a
        className={className}
        href={brochure.href}
        download={brochure.fileName}
        title={`PDF · ${formatFileSize(brochure.sizeBytes)}`}
      >
        {label}
      </a>
    );

  return (
    <main className="au-pd">
      <script type="application/ld+json">{JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>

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
            {story && <p className="au-pd-hero-tagline">{story.tagline}</p>}
            {township.reraId && <p className="au-pd-rera">RERA {township.reraId}</p>}
            <div className="au-pd-hero-actions">
              <button type="button" className="au-btn au-pd-btn-light" onClick={onBookVisit}>
                Book a site visit <ArrowRight />
              </button>
              {brochureLink(
                'au-btn au-pd-btn-ghost',
                <>
                  Brochure <DownloadIcon />
                </>,
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Key figures, over the foot of the opening ───────────────────── */}
      <div className="au-wrap">
        <dl className="au-pd-figures">
          {keyFigures.map((figure) => (
            <div key={figure.label}>
              <dt>{figure.label}</dt>
              <dd>{figure.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* ── Overview ────────────────────────────────────────────────────── */}
      <section className="au-pd-section" aria-labelledby="pd-overview-title">
        <AuReveal className="au-wrap au-pd-overview">
          <div>
            <span className="au-eyebrow">Overview</span>
            <h2 className="au-h2" id="pd-overview-title">
              {story ? story.overview.title : name}
            </h2>
            {story ? (
              <>
                <p className="au-sub au-pd-sub">{story.overview.sub}</p>
                <div className="au-pd-prose">
                  {story.overview.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </>
            ) : (
              <p className="au-pd-lead">{township.description}</p>
            )}
          </div>
          <div>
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
            {brochure && (
              <p className="au-pd-specs-foot">
                {brochureLink(
                  'au-text-link',
                  <>
                    Download the brochure <DownloadIcon />
                  </>,
                )}
              </p>
            )}
          </div>
        </AuReveal>
      </section>

      {/* ── Highlights ──────────────────────────────────────────────────── */}
      {story && (
        <section className="au-pd-section" aria-labelledby="pd-highlights-title">
          <div className="au-wrap">
            <AuReveal className="au-pd-head">
              <span className="au-eyebrow">Why {name}</span>
              <h2 className="au-h2" id="pd-highlights-title">
                Highlights of the township.
              </h2>
            </AuReveal>
            <AuReveal as="ul" className="au-pd-highlights">
              {story.highlights.map((highlight) => (
                <li key={highlight.title}>
                  <span className="au-pd-highlight-icon">
                    <Highlight icon={highlight.icon} />
                  </span>
                  <h3 className="au-item">{highlight.title}</h3>
                  <p>{highlight.text}</p>
                </li>
              ))}
            </AuReveal>
          </div>
        </section>
      )}

      {/* ── Plots & masterplan ──────────────────────────────────────────── */}
      {story && (
        <section className="au-pd-section" aria-labelledby="pd-plots-title">
          <div className="au-wrap">
            <AuReveal className="au-pd-plots">
              <div>
                <span className="au-eyebrow">{story.plots.sub}</span>
                <h2 className="au-h2" id="pd-plots-title">
                  {story.plots.title}
                </h2>
                <div className="au-pd-prose">
                  {story.plots.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
              <div>
                <dl className="au-pd-plot-facts">
                  {story.plots.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="au-pd-plots-actions">
                  <button type="button" className="au-btn au-btn-primary" onClick={onBookVisit}>
                    Ask for available plots <ArrowRight />
                  </button>
                  {brochureLink(
                    'au-btn au-btn-line',
                    <>
                      Brochure <DownloadIcon />
                    </>,
                  )}
                </div>
              </div>
            </AuReveal>
          </div>
        </section>
      )}

      {/* ── Amenities ───────────────────────────────────────────────────── */}
      {detail.amenities.length > 0 && (
        <section className="au-pd-section" aria-labelledby="pd-amenities-title">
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
                    <span className="au-pd-amenity-top">
                      <span className="au-pd-amenity-icon">
                        <AmenityIcon name={amenity} />
                      </span>
                      <span className="au-pd-index">{String(index + 1).padStart(2, '0')}</span>
                    </span>
                    <span className="au-item">{amenity}</span>
                    {story?.amenityNotes[amenity] && (
                      <span className="au-pd-amenity-note">{story.amenityNotes[amenity]}</span>
                    )}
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
              {story && <p className="au-pd-location-intro">{story.locationIntro}</p>}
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
        <section className="au-pd-section" aria-labelledby="pd-work-title">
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

      {/* ── The developer ───────────────────────────────────────────────── */}
      <section className="au-pd-section au-pd-dev" aria-labelledby="pd-dev-title">
        <AuReveal className="au-wrap au-pd-dev-in">
          <div>
            <span className="au-eyebrow">The developer</span>
            <h2 className="au-h2" id="pd-dev-title">
              Divine Vision Infratech, building on NH-44 since 2005.
            </h2>
            <p className="au-pd-dev-text">
              Townships and commercial landmarks along the NH-44 corridor in Haryana, from Divine City and Presidia
              Heights to The Destination and Divine City Center, delivered with the same care that goes into {name}.
            </p>
            <div className="au-pd-dev-links">
              <Link className="au-text-link" to="/our-story">
                Our story <ArrowRight />
              </Link>
              <Link className="au-text-link" to="/awards">
                Awards <ArrowRight />
              </Link>
            </div>
          </div>
          <dl className="au-pd-dev-stats">
            <div>
              <dt>Years in real estate</dt>
              <dd>{yearsInOperation}+</dd>
            </div>
            <div>
              <dt>Sq ft delivered</dt>
              <dd>5M+</dd>
            </div>
            <div>
              <dt>Satisfied clients</dt>
              <dd>5,000+</dd>
            </div>
          </dl>
        </AuReveal>
      </section>

      {/* ── Questions and answers ───────────────────────────────────────── */}
      {story && story.faqs.length > 0 && (
        <section className="au-pd-section" aria-labelledby="pd-faq-title">
          <div className="au-wrap au-pd-faq">
            <AuReveal className="au-pd-head">
              <span className="au-eyebrow">FAQs</span>
              <h2 className="au-h2" id="pd-faq-title">
                Questions about {name}.
              </h2>
              <p className="au-pd-faq-more">
                Something else? Call <a href={contact.phoneHref}>{contact.phone}</a>.
              </p>
            </AuReveal>
            <div className="au-pd-faq-list">
              {story.faqs.map((faq) => (
                <details key={faq.q} className="au-pd-faq-item">
                  <summary>
                    <h3>{faq.q}</h3>
                    <ChevronIcon />
                  </summary>
                  <p>{faq.a}</p>
                </details>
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
                {brochureLink('au-btn au-btn-line', 'Download brochure')}
              </div>
            </div>
          </div>
        </AuReveal>
      </section>
    </main>
  );
}

import { Link, useOutletContext } from 'react-router-dom';
import { ongoingProjects, type OngoingProject } from '../data/residentialProjects';
import { prefetchProjectDetail } from '../utils/routePreload';
import { PhotoHero } from '../components/PhotoHero';
import { VisitCtaSection } from '../components/VisitCtaSection';
import { ProjectMarquee } from '../components/home/ProjectTiles';
import { completedPortfolioProjects } from '../data/portfolioProjects';
import type { SiteOutletContext } from '../components/SiteLayout';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import { onSectionClick } from '../utils/scrollToSection';
import '../styles/residences.css';

/** Facts with a thin divider between them ("24 Acres | RERA Registered"). */
function FactList({ facts, className }: { facts: string[]; className: string }) {
  return (
    <ul className={className}>
      {facts.map((fact) => (
        <li key={fact}>{fact}</li>
      ))}
    </ul>
  );
}

/**
 * One ongoing township: the photo with an "Ongoing" tag on its right, the
 * name and town (a link to the project page, stretched over the whole card),
 * the summary, then its facts and "Read more".
 */
function OngoingCard({ project }: { project: OngoingProject }) {
  const to = `/residences/${project.id}`;
  const prefetch = {
    onMouseEnter: prefetchProjectDetail,
    onFocus: prefetchProjectDetail,
    onTouchStart: prefetchProjectDetail,
  };
  return (
    <AuReveal as="article" className="au-pj-card">
      <div className="au-pj-card-media">
        <img src={project.image} alt={project.alt} loading="lazy" decoding="async" />
        <span className="au-pj-status">Ongoing</span>
      </div>
      <div className="au-pj-card-body">
        <h3 className="au-item">
          <Link className="au-pj-link" to={to} {...prefetch}>
            {project.name}, {project.town}
          </Link>
        </h3>
        <p className="au-pj-card-summary">{project.summary}</p>
        <div className="au-pj-card-foot">
          <FactList facts={project.highlights} className="au-pj-facts" />
          <span className="au-pj-more" aria-hidden="true">
            Read more <ArrowRight />
          </span>
        </div>
      </div>
    </AuReveal>
  );
}

export function ResidencesPage() {
  const { onBookVisit } = useOutletContext<SiteOutletContext>();
  return (
    <>
      <main className="bg-bg">
        <PhotoHero
          image="/projects/residences-hero"
          widths={[1200, 1672]}
          width={1672}
          height={941}
          titleId="pj-title"
          // A township render with no words in it: the words go over its lower
          // left, and the trim keeps the shopping centre in the middle.
          focus="50% 58%"
          note="Artist’s impression"
        >
          <p className="au-photo-hero-eyebrow">Our Projects</p>
          <h1 id="pj-title" className="au-photo-hero-title">
            <span className="au-ln">
              <span>Plotted townships</span>
            </span>
            <span className="au-ln">
              <span>in Haryana.</span>
            </span>
          </h1>
          <p className="au-photo-hero-sub">
            Planned residential plots in Ganaur and Karnal, along the <span className="whitespace-nowrap">NH-44</span>{' '}
            corridor, where your home begins with the right land.
          </p>
          <div className="au-ctas">
            <a className="au-btn au-btn-primary" href="#ongoing" onClick={onSectionClick('ongoing')}>
              <span>Explore projects</span> <ArrowRight />
            </a>
            <button type="button" className="au-btn au-btn-line" onClick={onBookVisit}>
              Plan a site visit
            </button>
          </div>
        </PhotoHero>

        <section className="au-pj-statement" aria-labelledby="pj-statement-title">
          <AuReveal className="au-wrap">
            <h2 id="pj-statement-title">Explore spaces shaped by vision.</h2>
            <p className="au-sub">Discover our developments</p>
            <p className="au-pj-statement-body">
              At Divine Vision Infratech, we believe that every development is an opportunity to shape better living
              experiences. Explore our thoughtfully planned projects, where modern infrastructure, purposeful planning
              and a vision for tomorrow come together. From emerging locations to evolving communities, each project
              reflects our commitment to creating meaningful spaces that offer comfort, convenience and lasting value.
              Discover places designed not just for today, but for generations to come.
            </p>
          </AuReveal>
        </section>

        <div className="px-4 pb-20 sm:px-10">
          <section id="ongoing" className="au-pj-section" aria-labelledby="pj-ongoing-title">
            <h2 className="au-title" id="pj-ongoing-title">
              Ongoing projects
            </h2>
            <div className="au-pj-cards">
              {ongoingProjects.map((project) => (
                <OngoingCard key={project.id} project={project} />
              ))}
            </div>
          </section>

          {/* Completed projects: the home page's portfolio marquee, delivered projects only, edge to edge. */}
          <section className="au-pj-section" aria-label="Completed projects">
            <ProjectMarquee projects={completedPortfolioProjects} className="au-pj-marquee" />
          </section>

          {/* The home page's site-visit panel, fitted to this page's width. */}
          <VisitCtaSection onBookVisit={onBookVisit} className="au-pj-cta" />
        </div>
      </main>
    </>
  );
}

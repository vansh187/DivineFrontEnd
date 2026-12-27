import { Link, useOutletContext } from 'react-router-dom';
import { completedProjectGroups, ongoingProjects, type OngoingProject } from '../data/residentialProjects';
import { prefetchProjectDetail } from '../utils/routePreload';
import { PhotoHero } from '../components/PhotoHero';
import { VisitCtaSection } from '../components/VisitCtaSection';
import { ProjectMarquee } from '../components/home/ProjectTiles';
import { completedPortfolioProjects } from '../data/portfolioProjects';
import type { SiteOutletContext } from '../components/SiteLayout';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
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
          image="/projects/projects-hero"
          widths={[1200, 1853]}
          width={1853}
          height={849}
          title="Our Projects"
          subtitle="Building dream communities across Haryana."
          titleId="pj-title"
          // The title has the widest margin (left) and the top is open sky;
          // the photos (right) and icons (foot) sit closer to their edges.
          focus="70% 100%"
        />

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
          <section className="au-pj-section" aria-labelledby="pj-ongoing-title">
            <h2 className="au-title" id="pj-ongoing-title">
              Ongoing projects
            </h2>
            <div className="au-pj-cards">
              {ongoingProjects.map((project) => (
                <OngoingCard key={project.id} project={project} />
              ))}
            </div>
          </section>

          <section className="au-pj-section" aria-labelledby="pj-completed-title">
            <h2 className="au-title" id="pj-completed-title">
              Completed projects
            </h2>
            <p className="au-sub au-pj-section-sub">Milestones that define our journey.</p>
            {/* The home page's portfolio marquee, delivered projects only, edge to edge. */}
            <ProjectMarquee projects={completedPortfolioProjects} className="au-pj-marquee" />
            <AuReveal className="au-pj-done">
              {completedProjectGroups.map((group) => (
                <ul
                  key={group.label}
                  className="au-pj-done-group"
                  aria-label={`Completed ${group.label.toLowerCase()} projects`}
                >
                  {group.projects.map((project) => (
                    <li key={project.name}>
                      <h3 className="au-pj-done-name">
                        {project.name}, {project.town}
                      </h3>
                      <FactList facts={project.facts} className="au-pj-facts" />
                    </li>
                  ))}
                </ul>
              ))}
            </AuReveal>
          </section>

          {/* The home page's site-visit panel, fitted to this page's width. */}
          <VisitCtaSection onBookVisit={onBookVisit} className="au-pj-cta" />
        </div>
      </main>
    </>
  );
}

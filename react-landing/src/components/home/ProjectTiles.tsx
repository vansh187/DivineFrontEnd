import { Link } from 'react-router-dom';
import { portfolioProjects, type PortfolioProject } from '../../data/portfolioProjects';
import { prefetchProjectDetail } from '../../utils/routePreload';
import { ArrowRight } from './AuReveal';

function Tile({ project, hidden }: { project: PortfolioProject; hidden?: boolean }) {
  const live = project.href.startsWith('/residences/');
  return (
    <Link
      className="au-pt"
      to={project.href}
      tabIndex={hidden ? -1 : undefined}
      onMouseEnter={live ? prefetchProjectDetail : undefined}
      onFocus={live ? prefetchProjectDetail : undefined}
    >
      <span className="au-pt-photo">
        <img
          src={project.image}
          alt={hidden ? '' : project.alt}
          width={project.width}
          height={project.height}
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="au-pt-cap">
        <span>
          <b>{project.name}</b>
          {project.location && <small>{project.location}</small>}
        </span>
        <span className="au-pt-go" aria-hidden="true">
          <ArrowRight />
        </span>
      </span>
    </Link>
  );
}

/** Seconds per card, so the drift speed stays the same however many cards a set holds. */
const SECONDS_PER_CARD = 8.5;

/**
 * Project cards (the whole photo, a gold rule, then a navy band with the name
 * and location) drifting in a continuous loop. Every card is the same height
 * and as wide as its photo. The list is rendered as two identical sets so the
 * -50% loop is seamless; with few projects each set repeats the list (about
 * 290px per card) so it still outruns a wide screen. Every copy but the first
 * is hidden from assistive tech. Hover or focus pauses the flow.
 */
export function ProjectMarquee({ projects, className }: { projects: PortfolioProject[]; className?: string }) {
  if (projects.length === 0) return null;
  const repeats = Math.max(1, Math.ceil(10 / projects.length));
  const rounds = Array.from({ length: repeats }, (_, round) => round);
  const loopSeconds = repeats * projects.length * SECONDS_PER_CARD;
  return (
    <div className={className ? `au-pt-rail ${className}` : 'au-pt-rail'}>
      <div className="au-pt-track" style={{ animationDuration: `${loopSeconds}s` }}>
        {/* Only the first round of the first set is announced and focusable. */}
        <div className="au-pt-set">
          {rounds.map((round) =>
            projects.map((project) => <Tile key={`${round}-${project.name}`} project={project} hidden={round > 0} />),
          )}
        </div>
        <div className="au-pt-set" aria-hidden="true">
          {rounds.map((round) =>
            projects.map((project) => <Tile key={`${round}-${project.name}`} project={project} hidden />),
          )}
        </div>
      </div>
    </div>
  );
}

/** "Projects That Reflect Our Vision": the home page's portfolio marquee. */
export function ProjectTiles() {
  return (
    <section className="au-projects" id="projects" aria-labelledby="projects-title">
      <div className="au-wrap">
        <span className="au-eyebrow">Our Portfolio</span>
        <h2 className="au-h2" id="projects-title">
          Projects That Reflect Our Vision
        </h2>
      </div>
      <ProjectMarquee projects={portfolioProjects} />
    </section>
  );
}

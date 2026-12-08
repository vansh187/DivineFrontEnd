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
        <img src={project.image} alt={hidden ? '' : project.alt} loading="lazy" decoding="async" style={{ objectPosition: project.focus }} />
      </span>
      <span className="au-pt-cap">
        <span>
          <b>{project.name}</b>
          <small>{project.meta}</small>
        </span>
        <span className="au-pt-go" aria-hidden="true">
          <ArrowRight />
        </span>
      </span>
    </Link>
  );
}

/**
 * "Projects That Reflect Our Vision": project cards (photo, a gold rule, then
 * a navy band with the name and location) drifting in a continuous loop. The list is rendered twice so the -50% loop is seamless;
 * the copy is hidden from assistive tech. Hover or focus pauses the flow.
 */
export function ProjectTiles() {
  return (
    <section className="au-projects" id="projects" aria-labelledby="projects-title">
      <div className="au-wrap">
        <span className="au-eyebrow">Our Portfolio</span>
        <h2 className="au-h2" id="projects-title">
          Projects That Reflect <em>Our Vision</em>
        </h2>
      </div>

      <div className="au-pt-rail">
        <div className="au-pt-track">
          <div className="au-pt-set">
            {portfolioProjects.map((project) => (
              <Tile key={project.name} project={project} />
            ))}
          </div>
          <div className="au-pt-set" aria-hidden="true">
            {portfolioProjects.map((project) => (
              <Tile key={project.name} project={project} hidden />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

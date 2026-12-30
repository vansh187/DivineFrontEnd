import { useId, useState } from 'react';
import { JobApplicationForm } from '../components/careers/JobApplicationForm';
import { ArrowRight, AuReveal } from '../components/home/AuReveal';
import { DvEmblem } from '../components/DivineVisionLogo';
import { company } from '../data/company';
import { jobOpenings, type JobOpening } from '../data/careers';
import { useGoBack } from '../hooks/useGoBack';
import { onSectionClick, scrollToSection } from '../utils/scrollToSection';
import '../styles/careers.css';

/** The openings by team, in the order each team first appears in the list. */
function byDepartment(jobs: JobOpening[]) {
  const groups = new Map<string, JobOpening[]>();
  for (const job of jobs) groups.set(job.department, [...(groups.get(job.department) ?? []), job]);
  return [...groups].map(([department, openings]) => ({ department, openings }));
}

const departments = byDepartment(jobOpenings);

/** The opening: a navy panel under the header with the gold emblem behind the title. */
function CareersHero() {
  const goBack = useGoBack('/');
  const count = jobOpenings.length;
  return (
    <header className="au-cr-hero">
      <DvEmblem className="au-cr-hero-mark" />
      <div className="au-cr-hero-in au-wrap">
        <div>
          <button type="button" className="au-cr-back" onClick={goBack}>
            ← Back
          </button>
        </div>
        <div className="au-cr-hero-copy">
          <p className="au-cr-hero-eyebrow">Careers</p>
          <h1 className="au-cr-hero-title">Build your career with Divine Vision.</h1>
          <p className="au-cr-hero-sub">
            Since {company.foundedYear} we have been building planned townships along the NH-44 corridor. Grow with us
            in sales, site engineering, finance, marketing or customer care.
          </p>
          <div className="au-cr-hero-actions">
            <a className="au-btn au-cr-btn-gold" href="#openings" onClick={onSectionClick('openings')}>
              View {count} open {count === 1 ? 'role' : 'roles'} <ArrowRight />
            </a>
            <a className="au-btn au-cr-btn-ghost" href="#apply" onClick={onSectionClick('apply')}>
              Apply now
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

/** One opening as a card: its essentials and an "Apply now" that chooses it in the form below. */
function JobCard({ job, onApply }: { job: JobOpening; onApply: (job: JobOpening) => void }) {
  const titleId = `job-${job.id}-title`;
  return (
    <li id={`job-${job.id}`} className="au-cr-job">
      <article aria-labelledby={titleId}>
        <DvEmblem className="au-cr-job-mark" />
        <p className="au-cr-job-industry">Industry: Real Estate</p>
        <h4 id={titleId} className="au-item">
          {job.title}
        </h4>
        <dl className="au-cr-job-facts">
          <div>
            <dt>Experience</dt>
            <dd>{job.experience}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>{job.location}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{job.type}</dd>
          </div>
        </dl>
        <p className="au-cr-job-summary">{job.summary}</p>
        <button
          type="button"
          className="au-cr-apply"
          onClick={() => onApply(job)}
          aria-label={`Apply now for ${job.title}`}
        >
          Apply now <ArrowRight />
        </button>
      </article>
    </li>
  );
}

/**
 * /careers: the opening panel, a short introduction, the openings grouped
 * by team as cards, and the job application form on the page, where each
 * card's "Apply now" chooses its role. The openings live in data/careers.ts.
 */
export function CareersPage() {
  const uid = useId();
  const [position, setPosition] = useState('');

  const apply = (job: JobOpening) => {
    setPosition(job.title);
    scrollToSection('apply');
  };

  return (
    <main className="au-cr">
      <CareersHero />

      <section className="au-cr-intro au-wrap" aria-labelledby={`${uid}-intro`}>
        <AuReveal>
          <h2 id={`${uid}-intro`} className="au-title">
            Grow with a team that builds.
          </h2>
          <p className="au-sub">Life at Divine Vision</p>
          <p className="au-cr-intro-body">
            Our people take a township from open land to the day families move in: planning it, building it, selling it
            and caring for the families who live there. If you want your work to stand on the ground for years to come,
            we would like to hear from you.
          </p>
        </AuReveal>
      </section>

      <section id="openings" className="au-cr-openings au-wrap" aria-labelledby={`${uid}-openings`}>
        <div className="au-cr-section-head">
          <span className="au-eyebrow">Open positions</span>
          <h2 id={`${uid}-openings`} className="au-h2">
            Current openings.
          </h2>
        </div>
        <div className="au-cr-departments">
          {departments.map(({ department, openings }) => {
            const headingId = `${uid}-${department.replace(/\W+/g, '-').toLowerCase()}`;
            return (
              <section key={department} className="au-cr-department" aria-labelledby={headingId}>
                <h3 id={headingId} className="au-cr-department-title">
                  {department}
                  <span>
                    {openings.length} {openings.length === 1 ? 'opening' : 'openings'}
                  </span>
                </h3>
                <ul className="au-cr-jobs">
                  {openings.map((job) => (
                    <JobCard key={job.id} job={job} onApply={apply} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      <section id="apply" className="au-cr-apply-section au-wrap" aria-labelledby={`${uid}-apply`}>
        <div className="au-cr-apply-intro">
          <span className="au-eyebrow">Apply</span>
          <h2 id={`${uid}-apply`} className="au-h2">
            Job application form.
          </h2>
          <p className="au-sub">We would like to hear from you</p>
          <p className="au-cr-apply-text">
            Choose a role, tell us about yourself and attach your CV. If none of the openings fits, choose an open
            application and tell us where you would like to contribute.
          </p>
          <ol className="au-cr-steps">
            <li>Choose a role above, or an open application.</li>
            <li>Fill in your details and attach your CV as a PDF or Word file, up to 10 MB.</li>
            <li>Our HR team reviews every application and contacts shortlisted candidates.</li>
          </ol>
        </div>
        <JobApplicationForm position={position} onPositionChange={setPosition} />
      </section>
    </main>
  );
}

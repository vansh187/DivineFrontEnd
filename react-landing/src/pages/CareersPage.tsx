import { useCallback, useId, useState } from 'react';
import { PageBackArrow } from '../components/PageBackArrow';
import { JobApplicationDialog } from '../components/careers/JobApplicationDialog';
import { jobOpenings, type JobOpening } from '../data/careers';
import '../styles/listing.css';
import '../styles/careers.css';

function JobCard({ job, onApply }: { job: JobOpening; onApply: (job: JobOpening) => void }) {
  const titleId = `job-${job.id}-title`;
  return (
    <li id={`job-${job.id}`} className="au-cr-job">
      <article aria-labelledby={titleId}>
        <span className="au-cr-job-dept">{job.department}</span>
        <h3 id={titleId} className="au-item">
          {job.title}
        </h3>
        <p className="au-cr-job-meta">
          {job.location} · {job.type} · {job.experience}
        </p>
        <p className="au-cr-job-summary">{job.summary}</p>
        <button
          type="button"
          className="au-cr-apply"
          onClick={() => onApply(job)}
          aria-label={`Apply now for ${job.title}`}
        >
          Apply now
        </button>
      </article>
    </li>
  );
}

/**
 * /careers: the current openings, each with an "Apply now" that opens the
 * application form for that job. The openings live in data/careers.ts.
 */
export function CareersPage() {
  const uid = useId();
  const [applyingFor, setApplyingFor] = useState<JobOpening | null>(null);
  const closeDialog = useCallback(() => setApplyingFor(null), []);

  return (
    <main className="au-page au-listing au-careers">
      <div className="au-wrap">
        <header className="au-ph">
          <div className="au-ph-top">
            <PageBackArrow />
            <span className="au-eyebrow">Careers</span>
          </div>
          <h1 className="au-ph-h1">Build your career with Divine Vision.</h1>
        </header>

        <div className="au-cr-intro">
          <p className="au-cr-lead">
            Since 2005 we have been building planned townships along the NH-44 corridor. We are always glad to hear
            from people who want to grow with us, in sales, site engineering, finance, marketing or customer care.
          </p>
          <section aria-labelledby={`${uid}-how`}>
            <h2 id={`${uid}-how`} className="au-sub">
              How to apply
            </h2>
            <ol className="au-cr-steps">
              <li>Choose a role below and select Apply now.</li>
              <li>Fill in your details and attach your CV as a PDF or Word file, up to 10 MB.</li>
              <li>Our HR team reviews every application and contacts shortlisted candidates.</li>
            </ol>
          </section>
        </div>

        <section aria-labelledby={`${uid}-openings`} className="au-cr-openings">
          <h2 id={`${uid}-openings`} className="au-sub">
            Current openings
          </h2>
          <ul className="au-cr-jobs">
            {jobOpenings.map((job) => (
              <JobCard key={job.id} job={job} onApply={setApplyingFor} />
            ))}
          </ul>
        </section>
      </div>

      <JobApplicationDialog job={applyingFor} onClose={closeDialog} />
    </main>
  );
}

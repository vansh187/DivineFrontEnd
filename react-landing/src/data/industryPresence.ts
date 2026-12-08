/**
 * "Our Growing Industry Presence" — features, leadership perspectives and
 * recognition, shown above the footer on the home page.
 *
 * PLACEHOLDER CONTENT: sample entries so the section can be reviewed.
 * Replace with real features, talks and recognition (add `href` to link
 * out) before launch. Do not name real publications, events or awarding
 * bodies here unless the coverage or award actually happened.
 */
export interface PresenceEntry {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  title: string;
  /** Publication, event or forum, described generically until real. */
  source: string;
  href?: string;
}

export interface PresenceCategory {
  id: 'features' | 'leadership' | 'recognition';
  title: string;
  summary: string;
  entries: PresenceEntry[];
}

export const presenceCategories: PresenceCategory[] = [
  {
    id: 'features',
    title: 'Features',
    summary: 'Stories on our townships and the growth of the NH-1 corridor.',
    entries: [
      {
        date: '2026-10-12',
        title: 'Plotted townships redefining family living in Karnal',
        source: 'Regional business daily',
      },
      {
        date: '2026-08-30',
        title: 'Inside the planning of Suraksha Enclave, Ganaur',
        source: 'Real estate trade magazine',
      },
    ],
  },
  {
    id: 'leadership',
    title: 'Leadership Perspectives',
    summary: 'Views from our leadership on trust, planning and long-term value.',
    entries: [
      {
        date: '2026-09-24',
        title: 'Why transparency is the foundation of real estate',
        source: 'Industry roundtable',
      },
      {
        date: '2026-06-18',
        title: 'Building tier-2 Haryana: two decades of lessons',
        source: 'Leadership interview',
      },
    ],
  },
  {
    id: 'recognition',
    title: 'Recognition',
    summary: 'Acknowledgement of our work, delivery record and community focus.',
    entries: [
      {
        date: '2026-11-05',
        title: 'Recognised for timely project delivery',
        source: 'Regional real estate forum',
      },
      {
        date: '2026-03-14',
        title: 'Commended for community-first township planning',
        source: 'Industry awards evening',
      },
    ],
  },
];

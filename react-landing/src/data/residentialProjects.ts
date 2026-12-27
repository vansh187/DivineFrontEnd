/**
 * The Projects page (/residences): ongoing townships as cards, then the
 * completed projects as a list. Copy is the client's, word for word.
 */

export interface OngoingProject {
  /** Matches projectDetails, so "Read more" opens /residences/<id>. */
  id: string;
  name: string;
  town: string;
  image: string;
  alt: string;
  summary: string;
  /** Short facts under the summary. Area and plot counts must match
   *  projectDetails' specs (residentialProjects.test.ts checks). */
  highlights: string[];
}

export const ongoingProjects: OngoingProject[] = [
  {
    id: 'ops-divine-greens',
    name: 'OPS Divine Greens',
    town: 'Karnal',
    image: '/townships/ops-entrance.jpg',
    alt: 'The OPS Divine Greens entrance in Karnal, with its screened gate tower, fountains and Greens sign wall',
    summary:
      'A thoughtfully planned residential township designed to bring together modern infrastructure, open green spaces and comfortable community living. OPS Divine Greens reflects our commitment to creating meaningful spaces with lasting value.',
    highlights: ['24 Acres', 'RERA Registered', 'Premium Living'],
  },
  {
    id: 'suraksha-enclave',
    name: 'Suraksha Enclave',
    town: 'Ganaur',
    image: '/projects/suraksha-enclave-street.jpg',
    alt: 'A tree-lined street of two-storey homes in Suraksha Enclave, Ganaur, under a flowering gulmohar',
    summary:
      'A thoughtfully planned residential township that brings together modern infrastructure, open spaces and community living. Suraksha Enclave is designed to create a comfortable living environment while offering a foundation for long-term value and growth.',
    highlights: ['29 Acres', '750 Residential Plots', 'RERA Registered'],
  },
];

export interface CompletedProject {
  name: string;
  town: string;
  /** Shown separated by dividers, e.g. ["Residential Apartments", "2 & 3 BHK"]. */
  facts: string[];
}

/** In two groups, as the client laid them out: residential, then commercial. */
export const completedProjectGroups: { label: string; projects: CompletedProject[] }[] = [
  {
    label: 'Residential',
    projects: [
      { name: 'Divine City', town: 'Ganaur', facts: ['Self-Sustained Residential Township', 'Ganaur'] },
      { name: 'Presidia Heights', town: 'Ganaur', facts: ['Residential Apartments', '2 & 3 BHK', '216 Units'] },
    ],
  },
  {
    label: 'Commercial',
    projects: [
      {
        name: 'The Destination',
        town: 'Ganaur',
        facts: ['Commercial Complex', '156 Retail Shops', 'Serviced Apartments'],
      },
      {
        name: 'Divine City Center',
        town: 'Kurukshetra',
        facts: ['Mixed-Use Commercial Development', '217 Shops'],
      },
    ],
  },
];

export interface ProjectSpec {
  label: string;
  value: string;
}

/**
 * One entry per live (bookable) township. Adding an entry here — plus its
 * journeyStops page content — is all it takes for a new project to appear in
 * the home page project stack, the header "Our Projects" dropdown, the
 * full-screen menu and the footer. Array order is display order.
 */
export interface ProjectDetail {
  id: string;
  /** Town shown on the "Now booking · …" tag. */
  town: string;
  /** Short location line for menus, e.g. "Karnal · NH-1". */
  locality: string;
  /** Home page card: photo and one-paragraph pitch. Falls back to the
   *  project's hero image and description when omitted. */
  card?: { image?: string; blurb?: string };
  amenities: string[];
  specs: ProjectSpec[];
}

export const projectDetails: ProjectDetail[] = [
  {
    id: 'ops-divine-greens',
    town: 'Karnal',
    locality: 'Karnal · NH-1',
    card: {
      image: '/townships/ops-entrance.jpg',
      blurb:
        'A premium plotted township bang on NH-1 Karnal Extension — the Florence Club, a 24 m spine road and parks planned for the fifth year, not just the ribbon-cutting.',
    },
    amenities: [
      'Florence Club',
      'Tennis court',
      'Cricket pitch',
      'Amphitheatre',
      'Cycling track',
      "Two children's parks",
      'Temple',
      'Sewage treatment plant',
    ],
    specs: [
      { label: 'RERA no.', value: 'HRERA-PKL-KRL-621-2024' },
      { label: 'Total plots', value: '368 plots' },
      { label: 'Plot sizes', value: '125–180 sq yd' },
      { label: 'Total area', value: '22 acres' },
    ],
  },
  {
    id: 'suraksha-enclave',
    town: 'Ganaur',
    locality: 'Sector 15, Ganaur',
    card: {
      image: '/townships/suraksha-entrance.jpg',
      blurb:
        'Sector 15, Ganaur, 250 metres off the highway. Phase 1 is already occupied — the neighbourhood exists before you book.',
    },
    amenities: [
      '24-hour security',
      'Yoga podium',
      'Jogging track',
      'Community centre',
      'Rainwater harvesting',
      'Shopping arcade',
    ],
    specs: [
      { label: 'RERA no.', value: 'HRERA-PKL-SNP-972-2026' },
      { label: 'Total plots', value: '700 plots' },
      { label: 'Plot sizes', value: '120–180 sq yd' },
      { label: 'Total area', value: '29 acres' },
    ],
  },
];

export function getProjectDetail(id: string): ProjectDetail | undefined {
  return projectDetails.find((project) => project.id === id);
}

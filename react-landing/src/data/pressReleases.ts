/**
 * Public relations / press items for the home page.
 *
 * PLACEHOLDER CONTENT: these are sample stories so the section can be
 * reviewed. Replace every entry with real releases and coverage (and add
 * `href` to link out) before launch.
 */
export interface PressItem {
  id: string;
  /** Press Release, Media Coverage, Milestone, Community, Interview… */
  kind: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  headline: string;
  excerpt: string;
  /** Who published it, e.g. "Divine Vision Newsroom". */
  source: string;
  image: string;
  imageAlt: string;
  /** Link to the full story. Without it the item is not clickable. */
  href?: string;
}

export const pressItems: PressItem[] = [
  {
    id: 'ops-phase-two',
    kind: 'Press Release',
    date: '2026-11-18',
    headline: 'Divine Vision opens Phase II plot bookings at OPS Divine Greens, Karnal',
    excerpt:
      'Following strong demand in the first phase, the second phase brings new residential plots on the NH-1 corridor, with wide internal roads, landscaped parks and a dedicated community zone.',
    source: 'Divine Vision Newsroom',
    image: '/townships/ops-hero.jpg',
    imageAlt: 'Entrance boulevard at OPS Divine Greens, Karnal',
  },
  {
    id: 'nh1-corridor',
    kind: 'Media Coverage',
    date: '2026-10-27',
    headline: 'How the NH-1 corridor is reshaping plotted living in Karnal and Ganaur',
    excerpt: 'A look at how planned townships are drawing families to the region.',
    source: 'Regional business daily',
    image: '/landmarks/nh1.jpg',
    imageAlt: 'NH-1 highway near Karnal',
  },
  {
    id: 'suraksha-milestone',
    kind: 'Milestone',
    date: '2026-09-15',
    headline: 'Suraksha Enclave completes internal roads and park development in Sector 15, Ganaur',
    excerpt: 'Key infrastructure works are complete ahead of schedule.',
    source: 'Divine Vision Newsroom',
    image: '/site-progress/suraksha/suraksha-park-pathway.jpg',
    imageAlt: 'Park pathway at Suraksha Enclave, Ganaur',
  },
  {
    id: 'plantation-drive',
    kind: 'Community',
    date: '2026-08-09',
    headline: 'Residents and team plant 500 saplings at OPS Divine Greens',
    excerpt: 'A community plantation drive marking the monsoon season.',
    source: 'Divine Vision Newsroom',
    image: '/site-progress/divine-greens/divine-greens-community-park.jpg',
    imageAlt: 'Community park at OPS Divine Greens',
  },
  {
    id: 'leadership-interview',
    kind: 'Interview',
    date: '2026-07-21',
    headline: 'Two decades on the NH-1 corridor: a conversation with Divine Vision’s leadership',
    excerpt: 'On trust, transparency and building for the long term.',
    source: 'Real estate trade magazine',
    image: '/townships/suraksha-entrance.jpg',
    imageAlt: 'Gateway of Suraksha Enclave',
  },
];

/** Every press item, newest first. Both the home page and /newsroom read this,
 *  so a new entry can be added anywhere in the list above. */
export const pressByDate: PressItem[] = [...pressItems].sort((a, b) => b.date.localeCompare(a.date));

/** Where a story lives on the newsroom page. */
export function pressAnchor(item: PressItem) {
  return `press-${item.id}`;
}

const pressDateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** "18 Nov 2026" from "2026-11-18". */
export function formatPressDate(iso: string) {
  return pressDateFormat.format(new Date(`${iso}T00:00:00`));
}

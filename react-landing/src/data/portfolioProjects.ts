/**
 * The portfolio strip on the home page ("Projects That Reflect Our Vision").
 * Every photo is a 9:16 portrait from the client (public/townships/portfolio/),
 * listed in the client's order.
 */
export interface PortfolioProject {
  name: string;
  /** Town only ("Ganaur") — the short line under the name. */
  location?: string;
  image: string;
  alt: string;
  /** The photo's pixel size: the tile shows it whole, at this shape. */
  width: number;
  height: number;
  href: string;
}

/** All portfolio photos share one 9:16 size. */
const PORTRAIT = { width: 720, height: 1280 } as const;

export const portfolioProjects: PortfolioProject[] = [
  {
    name: 'Presidia Heights',
    location: 'Ganaur',
    image: '/townships/portfolio/presidia-heights.jpg',
    ...PORTRAIT,
    alt: 'Presidia Heights in Ganaur, apartment towers with yellow balconies around a landscaped pool',
    href: '/our-work',
  },
  {
    name: 'Divine City Center',
    location: 'Kurukshetra',
    image: '/townships/portfolio/divine-city-centre.jpg',
    ...PORTRAIT,
    alt: 'Divine City Centre in Kurukshetra, a mixed-use commercial building with retail and dining',
    href: '/our-work',
  },
  {
    name: 'The Destination',
    location: 'Ganaur',
    image: '/townships/portfolio/the-destination.jpg',
    ...PORTRAIT,
    alt: 'The Destination, a commercial complex in Ganaur, with its signature gateway frame',
    href: '/our-work',
  },
  {
    name: 'Presidia Royal',
    location: 'Ganaur',
    image: '/townships/portfolio/presidia-royal.jpg',
    ...PORTRAIT,
    alt: 'Presidia Royal in Ganaur, low-rise residences with glass balconies and landscaped frontage',
    href: '/our-work',
  },
  {
    name: 'Suraksha Enclave',
    location: 'Ganaur',
    image: '/townships/portfolio/suraksha-enclave.jpg',
    ...PORTRAIT,
    alt: 'The gated entrance of Suraksha Enclave in Ganaur at dusk, with its guard posts and sign',
    href: '/residences/suraksha-enclave',
  },
  {
    name: 'OPS Divine Greens',
    location: 'Karnal',
    image: '/townships/portfolio/ops-divine-greens.jpg',
    ...PORTRAIT,
    alt: 'Entrance of OPS Divine Greens in Karnal, with its screened gate tower and Greens sign wall',
    href: '/residences/ops-divine-greens',
  },
  {
    name: 'Divine City',
    location: 'Ganaur',
    image: '/townships/portfolio/divine-city.jpg',
    ...PORTRAIT,
    alt: 'The "Welcome to Divine City" arch over the entrance road of the Divine City township in Ganaur',
    href: '/our-work',
  },
];

/**
 * The delivered projects from the strip, for the Projects page's "Completed
 * projects" marquee: every photo except the townships still booking (those
 * link to their own /residences/ page).
 */
export const completedPortfolioProjects = portfolioProjects.filter(
  (project) => !project.href.startsWith('/residences/'),
);

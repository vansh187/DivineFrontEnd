/**
 * The portfolio strip on the home page ("Projects That Reflect Our Vision").
 * Only projects with a client-supplied photo are listed; Divine City,
 * Presidia Heights and Suraksha Enclave come back once their photos arrive.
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

export const portfolioProjects: PortfolioProject[] = [
  {
    name: 'Divine City Center',
    location: 'Kurukshetra',
    image: '/townships/divine-city-centre.jpg',
    width: 1198,
    height: 670,
    alt: 'Divine City Centre in Kurukshetra, a mixed-use commercial building with retail and dining',
    href: '/our-work',
  },
  {
    name: 'The Destination',
    location: 'Ganaur',
    image: '/townships/the-destination.jpg',
    width: 1200,
    height: 668,
    alt: 'The Destination, a commercial complex in Ganaur, with its signature gateway frame',
    href: '/our-work',
  },
  {
    name: 'Presidia Royal',
    location: 'Ganaur',
    image: '/townships/presidia-royal.jpg',
    width: 1200,
    height: 540,
    alt: 'Presidia Royal in Ganaur, low-rise residences with glass balconies and landscaped frontage',
    href: '/our-work',
  },
  {
    name: 'OPS Divine Greens',
    location: 'Karnal',
    image: '/townships/ops-divine-greens-entrance.jpg',
    width: 1200,
    height: 670,
    alt: 'Entrance of OPS Divine Greens in Karnal, with its screened gate tower and Greens sign wall',
    href: '/residences/ops-divine-greens',
  },
];

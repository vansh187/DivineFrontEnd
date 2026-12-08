/**
 * Blog articles: the home page "From Our Blog" row, /blogs and /blogs/<slug>.
 *
 * SAMPLE CONTENT: these articles are general buyer guidance written so the
 * blog can be reviewed. Have the team check or replace every article before
 * launch. Each article also needs an entry in seo-pages.json (path
 * `/blogs/<slug>`) for its page title and description; a test checks this.
 */
export type BlogBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] };

export interface BlogPost {
  /** The article's address: /blogs/<slug>. */
  slug: string;
  /** Buyer's Guide, Location, Investment… */
  category: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  body: BlogBlock[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'rera-plot-checklist',
    category: "Buyer's Guide",
    date: '2026-11-28',
    title: 'Buying a RERA-approved plot: a checklist before you book',
    excerpt: 'The documents, approvals and site checks worth confirming before you pay a booking amount.',
    image: '/site-progress/suraksha/suraksha-aerial-layout.jpg',
    imageAlt: 'Aerial view of a plotted township layout',
    body: [
      {
        type: 'p',
        text: 'A plot is often the largest purchase a family makes, and most of the risk sits in the paperwork rather than the land itself. A few careful checks before you pay a booking amount will tell you whether a project is properly approved, what exactly you are buying and what you will pay over time.',
      },
      { type: 'h2', text: 'Start with the RERA registration' },
      {
        type: 'p',
        text: 'Every plotted colony above the size threshold must be registered with the state real estate regulator, which in Haryana is HRERA. Ask for the registration number and look it up yourself on the HRERA website. The registered page shows the promoter, the approved area, the completion date the developer has committed to and the quarterly progress they report.',
      },
      {
        type: 'p',
        text: 'Under the RERA Act, a developer cannot ask for more than ten per cent of the cost as an advance before an agreement for sale is signed and registered. If you are asked for more, pause and ask why.',
      },
      { type: 'h2', text: 'Check the licence and the layout' },
      {
        type: 'list',
        items: [
          'The colony licence from the Department of Town and Country Planning (DTCP), Haryana, and that it is valid for the land you are buying into.',
          'The approved layout plan, and where your plot sits on it: its number, size, facing and the width of the road in front.',
          'Which areas are marked for parks, schools, commercial use and community facilities, so you know what will be built around you.',
        ],
      },
      { type: 'h2', text: 'Read the agreement and the payment plan' },
      {
        type: 'p',
        text: 'The builder-buyer agreement should state the plot number and area, the total price and what it includes, the payment schedule, the possession date and what happens if either side is late. Check for charges that sit outside the base price, such as preferential location charges, development charges and maintenance, and ask for every figure in writing.',
      },
      { type: 'h2', text: 'Visit the site, more than once' },
      {
        type: 'list',
        items: [
          'Walk to your plot and see that it is demarcated on the ground as shown on the layout.',
          'Look at the internal roads, drainage, street lighting, water supply and power lines already in place.',
          'Talk to people who have already bought or built in the township.',
        ],
      },
      {
        type: 'p',
        text: 'Keep a copy of every approval, receipt and letter in one folder. A developer who is confident in their approvals will share them readily, and our sales team is happy to walk you through each document for our townships.',
      },
    ],
  },
  {
    slug: 'nh1-corridor-living',
    category: 'Location',
    date: '2026-11-12',
    title: 'Living on the NH-1 corridor: Karnal and Ganaur at a glance',
    excerpt: 'Schools, hospitals, rail links and the highway: what daily life looks like around our townships.',
    image: '/landmarks/nh1-ganaur.jpg',
    imageAlt: 'NH-1 highway near Ganaur',
    body: [
      {
        type: 'p',
        text: 'The old Grand Trunk Road, now numbered NH-44 but still called NH-1 by most people here, links Delhi with Sonipat, Panipat, Karnal and Ambala. Towns along it have grown steadily, and for many families they now offer a calmer pace of life without losing touch with the capital region.',
      },
      { type: 'h2', text: 'Ganaur: close to Delhi, with room to breathe' },
      {
        type: 'p',
        text: 'Ganaur sits in Sonipat district, on both the highway and the Delhi–Ambala rail line, which makes it practical for people who travel towards Delhi for work. Daily needs, schools and hospitals are within the town, and plotted townships give families room that is hard to find closer in.',
      },
      { type: 'h2', text: 'Karnal: a settled city with established services' },
      {
        type: 'p',
        text: 'Karnal is a district headquarters with long-established schools, hospitals, markets and a railway station on the same line. Families who move here often mention the green spaces, the lower cost of living and the shorter daily commutes.',
      },
      { type: 'h2', text: 'What to look at when you visit' },
      {
        type: 'list',
        items: [
          'Travel time from the township to the schools and hospitals your family would use.',
          'How you would reach the highway and the nearest railway station at rush hour.',
          'Markets, banks and everyday shops within a short drive.',
          'How the area around the township is planned to grow over the next few years.',
        ],
      },
      {
        type: 'p',
        text: 'The best way to judge a location is to spend a morning there. Our team can arrange a site visit and show you the neighbourhood around each township.',
      },
    ],
  },
  {
    slug: 'plot-or-apartment',
    category: 'Investment',
    date: '2026-10-30',
    title: 'Plot or apartment? Choosing the right first property for your family',
    excerpt: 'How land ownership, flexibility to build and long-term value compare for a first purchase.',
    image: '/site-progress/divine-greens/divine-greens-boulevard.jpg',
    imageAlt: 'Tree-lined boulevard at OPS Divine Greens',
    body: [
      {
        type: 'p',
        text: 'For a first property, most families weigh a plot against an apartment. Both can be sound choices; they suit different plans, budgets and timelines. Here is how they compare on the points buyers ask us about most.',
      },
      { type: 'h2', text: 'What you own' },
      {
        type: 'p',
        text: 'With a plot you own a defined piece of land, recorded in your name. With an apartment you own the flat and an undivided share of the land the building stands on, shared with every other owner. Land is the part of a property that does not age, which is why many buyers see a plot as a long-term holding.',
      },
      { type: 'h2', text: 'Freedom to build, in your own time' },
      {
        type: 'p',
        text: 'A plot lets you design a home around your family, within the township’s building rules, and build when it suits you: straight away, in phases, or years later. An apartment is ready to live in sooner, but its layout, size and finishes are decided for you.',
      },
      { type: 'h2', text: 'Costs to plan for' },
      {
        type: 'list',
        items: [
          'Plot: the land price now, then construction later, which you can plan and fund separately.',
          'Apartment: one price that includes construction, plus monthly maintenance for shared facilities.',
          'Loans: banks lend for both, but plot loans usually come with conditions on when you must start building, so ask your lender early.',
        ],
      },
      { type: 'h2', text: 'Which suits you?' },
      {
        type: 'p',
        text: 'If you need a home to move into soon, an apartment may fit better. If you want land in your own name, the freedom to build your way and a property that can grow with your family, a plot in a well-planned, approved township is worth a close look.',
      },
    ],
  },
];

/** Newest first. */
export const blogByDate: BlogPost[] = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));

export function blogHref(post: BlogPost) {
  return `/blogs/${post.slug}`;
}

export function findBlogPost(slug: string | undefined) {
  return blogPosts.find((post) => post.slug === slug);
}

/** Reading time in minutes, at about 200 words a minute. */
export function readMinutes(post: BlogPost) {
  const text = post.body.map((block) => (block.type === 'list' ? block.items.join(' ') : block.text)).join(' ');
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}

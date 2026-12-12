/**
 * Public relations, shown on /newsroom ("Public Relation") and the home page
 * newsroom: every article from our PR agency's monthly coverage reports, each
 * on its own tile with a screenshot of the coverage (cropped from the report)
 * and a link to the article itself. Print-only coverage has no web address, so
 * it opens its own page on this site (/newsroom/<id>) with the clipping and its
 * text written out below.
 *
 * Screenshots live in public/press/articles/. To add a month, add its
 * screenshots there and a `month` plus its articles below; the lists sort
 * themselves newest first.
 */
export interface PressItem {
  id: string;
  /** Authored Article, Industry Story, Press Release… */
  kind: string;
  /** ISO date, YYYY-MM-DD. Sets the order (newest first). */
  date: string;
  /** Shown instead of the date, e.g. the report month "November 2026". */
  period?: string;
  headline: string;
  excerpt?: string;
  /** Who published it. */
  source: string;
  image: string;
  imageAlt: string;
  /** The article: a web address, or for print a page on this site. */
  href?: string;
  /** Text of that link. Defaults to "Read story". */
  linkLabel?: string;
  /** Print only: the clipping's text, shown under it on its page. */
  clipping?: Clipping;
}

/** The words of a print clipping, as printed. */
export interface Clipping {
  byline?: string;
  /** The line under the headline. */
  standfirst?: string;
  paragraphs: string[];
  /** Set when only the passage featuring Divine Vision is given, not the whole story. */
  excerpt?: boolean;
  /**
   * The scanned clipping, when the item's `image` is a clear card made from it
   * instead (for scans too low-resolution to read). Shown on the clipping's
   * page as the original.
   */
  scan?: string;
  /**
   * Widest the scan is shown, in CSS pixels. Set it for low-resolution scans
   * so they are shown small and stay sharp instead of being stretched.
   */
  maxWidth?: number;
}

interface Month {
  /** Label shown on each tile: the month the report is named for. */
  label: string;
  /** Last day the report covers; every article in it sorts by this. */
  end: string;
}

const months = {
  may: { label: 'May 2026', end: '2026-06-18' },
  jun: { label: 'June 2026', end: '2026-07-18' },
  jul: { label: 'July 2026', end: '2026-08-18' },
  augSep: { label: 'August – September 2026', end: '2026-09-18' },
  oct: { label: 'October 2026', end: '2026-10-18' },
  nov: { label: 'November 2026', end: '2026-11-20' },
} satisfies Record<string, Month>;

interface Article {
  /** Screenshot file name in public/press/articles/, without .jpg. Also the id. */
  shot: string;
  kind: 'Authored Article' | 'Industry Story';
  source: string;
  headline: string;
}

/** Coverage with its own web address. */
function online(month: Month, article: Article & { url: string }): PressItem {
  return {
    id: article.shot,
    kind: article.kind,
    date: month.end,
    period: month.label,
    headline: article.headline,
    source: article.source,
    image: `/press/articles/${article.shot}.jpg`,
    imageAlt: `${article.source}: “${article.headline}”`,
    href: article.url,
    linkLabel: 'Read article',
  };
}

/** Print-only coverage: opens its own page with the clipping and its text. */
function print(month: Month, article: Article & { clipping: Clipping }): PressItem {
  return {
    id: article.shot,
    kind: article.kind,
    date: month.end,
    period: month.label,
    headline: article.headline,
    source: article.source,
    image: `/press/articles/${article.shot}.jpg`,
    imageAlt: `${article.source} print clipping: “${article.headline}”`,
    href: `/newsroom/${article.shot}`,
    linkLabel: 'Read clipping',
    clipping: article.clipping,
  };
}

// Within a month, articles keep the order listed here (the report's order).
export const pressItems: PressItem[] = [
  // November 2026 (19 Oct – 20 Nov)
  online(months.nov, {
    shot: '2026-11-hello-entrepreneur-growth-corridors',
    kind: 'Authored Article',
    source: 'Hello Entrepreneur',
    headline: 'Why India’s Next Real Estate Boom Could Come From Growth Corridors, Not Big Cities',
    url: 'https://helloentrepreneurs.com/news-desk/why-indias-next-real-estate-boom-could-come-from-growth-corridors-not-big-cities-103403/',
  }),
  online(months.nov, {
    shot: '2026-11-business-world-affordability',
    kind: 'Industry Story',
    source: 'Business World',
    headline: 'Festive Real Estate Demand Splits as Affordability Shapes Buyer Decisions',
    url: 'https://www.businessworld.in/article/festive-real-estate-demand-splits-as-affordability-shapes-buyer-decisions-630973',
  }),
  online(months.nov, {
    shot: '2026-11-business-world-selective-demand',
    kind: 'Industry Story',
    source: 'Business World',
    headline: 'Festive Housing Demand Turns Selective as Buyers Seek Value',
    url: 'https://www.businessworld.in/article/festive-housing-demand-turns-selective-as-buyers-seek-value-629025',
  }),
  online(months.nov, {
    shot: '2026-11-bizz-buzz-smart-living',
    kind: 'Industry Story',
    source: 'Bizz Buzz (The Hans India)',
    // The report gives only an e-paper link, no title: a line Himashu Luthra is quoted with.
    headline: '“Being ‘smart’ is not just about adding technology”',
    url: 'https://epaper.bizzbuzz.news/Home/ShareArticle?OrgId=2111448d6e7',
  }),

  // October 2026 (19 Sep – 18 Oct)
  online(months.oct, {
    shot: '2026-10-prop-news-time-infrastructure',
    kind: 'Authored Article',
    source: 'Prop News Time',
    headline: 'How Infrastructure Development Shapes Urban Investment Opportunity',
    url: 'https://propnewstime.com/latestnewsstories/MzgyMTA=/how-infrastructure-development-shapes-urban-investment-opportunity',
  }),
  online(months.oct, {
    shot: '2026-10-tushar-mangl-communities',
    kind: 'Authored Article',
    source: 'Tushar Mangl Media',
    headline: 'Why the Future of Real Estate Lies in Building Communities, Not Just Properties',
    url: 'https://www.tusharmangl.com/2026/10/future-of-real-estate-communities.html',
  }),
  print(months.oct, {
    shot: '2026-10-toi-all-roads-lead-home',
    kind: 'Industry Story',
    source: 'The Times of India · Times Property',
    headline: 'All roads lead home',
    clipping: {
      byline: 'Gladwin Menezes, The Times of India',
      standfirst: 'What if the biggest luxury in a city is not extra square feet, but having everything you need within easy reach?',
      excerpt: true,
      // The agency's scan is only 281 px wide, so the tile uses a clear card
      // made from it (headline, standfirst and quote) and the page shows the
      // scan small, as the original.
      scan: '/press/articles/2026-10-toi-all-roads-lead-home-scan.jpg',
      maxWidth: 420,
      paragraphs: [
        '“A large apartment attached to a long daily commute is starting to look less appealing than a smaller one located close to everything that matters. Proximity to office, school and hospital now carries real weight in the buying decision, at times outweighing the appeal of an additional bedroom. Carpet area remains an important factor, but connectivity has emerged as an equally strong one, and buyers are increasingly weighing the two together rather than choosing size by default,” shares Himashu Luthra, managing director, Divine Vision Infratech.',
      ],
    },
  }),
  online(months.oct, {
    shot: '2026-10-bizz-buzz-integrated-townships',
    kind: 'Industry Story',
    source: 'Bizz Buzz (The Hans India)',
    headline: 'Beyond Buildings: Why Homebuyers Are Shifting to Integrated Townships',
    url: 'https://www.bizzbuzz.news/industry/realestate/beyond-buildings-why-homebuyers-are-shifting-to-integrated-townships-1410954',
  }),

  // August – September 2026 (19 Aug – 18 Sep)
  online(months.augSep, {
    shot: '2026-09-tech-graph-trust-transparency',
    kind: 'Authored Article',
    source: 'Tech Graph',
    headline: 'The Role of Trust and Transparency in Indian Real Estate',
    url: 'https://techgraph.co/real-estate/the-role-of-trust-and-transparency-in-india-real-estate/',
  }),
  print(months.augSep, {
    shot: '2026-09-toi-home-away-from-home',
    kind: 'Industry Story',
    source: 'The Times of India · Times Property',
    headline: 'Home away from home',
    clipping: {
      byline: 'Gladwin Menezes, The Times of India',
      standfirst:
        'Once a symbol of affluence, the second home is now becoming a practical weekend escape, offering families a place to unwind, reconnect and spend time together.',
      excerpt: true,
      // The agency's scan is only 423 px wide.
      maxWidth: 460,
      paragraphs: [
        '“Many buyers today are opting for apartments, duplexes and penthouses in gated developments, which offer the added convenience of security and regular maintenance. Managing a property from a distance, particularly one that is used only occasionally, can be a challenge for many owners. What appeals to buyers is the assurance that their second home will remain well-maintained and cared for, even when they are away, helping preserve both its appeal and value,” opines Himashu Luthra, managing director, Divine Vision Infratech.',
      ],
    },
  }),
  online(months.augSep, {
    shot: '2026-09-business-world-delhi-ncr',
    kind: 'Industry Story',
    source: 'Business World',
    headline: 'Delhi NCR Housing Market Sees Diverging Trends Across Micro-Markets',
    url: 'https://www.businessworld.in/article/delhi-ncr-housing-market-sees-diverging-trends-across-micro-markets-624455',
  }),
  online(months.augSep, {
    shot: '2026-09-hello-entrepreneur-divine-vision',
    kind: 'Industry Story',
    source: 'Hello Entrepreneur',
    headline: 'Divine Vision Infratech: Building Haryana’s Future Through Trust and Planned Communities',
    url: 'https://helloentrepreneurs.com/business/divine-vision-infratech-building-haryanas-future-through-trust-and-planned-communities-98829/',
  }),

  // July 2026 (19 Jul – 18 Aug)
  print(months.jul, {
    shot: '2026-07-torbit-emerging-markets',
    kind: 'Authored Article',
    source: 'Torbit Realty',
    headline: 'Capitalising on the Profit Potential of Emerging Markets with Early Entry',
    clipping: {
      byline: 'Himashu Luthra, MD, Divine Vision Infratech · Torbit Investment Guide',
      paragraphs: [
        'Early investment in developing areas can deliver higher returns as land and property prices are low, rapid urban growth drives future demand and infrastructure and connectivity projects like highways and metro rail significantly boost property value over time.',
        'Those who anticipate a city’s growth before it materialises, get long-term value in real estate. The significant scale of change amid infra push opens vast new opportunities for growth, far more than existing cities can hold. These opportunities will flow instead to the areas that are still taking shape. In such developing regions, improved connectivity, new infrastructure, and rising economic activity are only beginning to translate into value. For investors willing to enter at this stage, the … begins. Properties in developing locations are priced well below their mature-market equivalents, simply because the value they will eventually hold has not yet been built in. That gap between current price and future worth is precisely what an early investor is buying. It means capital can secure a stronger position than it ever could in an already-established district.',
        'The infrastructural development in the form of new roads, expressways, metro routes, railway infrastructure improvements, and airports have consistently proven to be the single strongest catalyst for real estate development. Wherever such infrastructure comes up, property demand and value follow with remarkable consistency. Data on … population that needs housing within a reasonable commute, and that need translates directly into sustained demand for real estate in the surrounding area. This is where increased demand and reduced supply take hold. Once a location and its trajectory become widely recognised, demand accelerates far faster than new supply can follow, and that mismatch drives the sharpest phase of appreciation.',
        'This results in an improved appreciation value. Mature markets can offer stability, but their scope for further growth is naturally limited by how much of their potential has already been realised. Emerging markets remain firmly within their growth cycle, and that is precisely where the strongest appreciation potential lies.',
      ],
    },
  }),
  online(months.jul, {
    shot: '2026-07-outlook-capital-gains-cash-flow',
    kind: 'Industry Story',
    source: 'Outlook India',
    headline: 'From Capital Gains to Cash Flow',
    url: 'https://www.outlookindia.com/announcements/news-media-wire/from-capital-gains-to-cash-flow',
  }),
  online(months.jul, {
    shot: '2026-07-business-world-rent-emi',
    kind: 'Industry Story',
    source: 'Business World',
    headline: 'Caught Between Rent and EMI: India’s Middle-Class Housing Dilemma',
    url: 'https://www.businessworld.in/article/caught-between-rent-and-emi-india-s-middle-class-housing-dilemma-617197',
  }),
  online(months.jul, {
    shot: '2026-07-bizz-buzz-transparency',
    kind: 'Industry Story',
    source: 'Bizz Buzz (The Hans India)',
    headline: 'Why Transparency Will Define the Future of Indian Real Estate',
    url: 'https://www.bizzbuzz.news/industry/why-transparency-will-define-future-of-indian-real-estate-1400371',
  }),

  // June 2026 (19 Jun – 18 Jul)
  online(months.jun, {
    shot: '2026-06-magicbricks-retail-demand',
    kind: 'Authored Article',
    source: 'MagicBricks',
    headline: 'How India’s Emerging Cities Are Driving Retail Market Demand',
    url: 'https://www.magicbricks.com/blog/tier-1-and-tier-2-cities-drive-retail-market-demand-in-india/150186.html',
  }),
  online(months.jun, {
    shot: '2026-06-property-times-trust-transparency',
    kind: 'Authored Article',
    source: 'The Property Times',
    headline: 'Trust, Transparency and Timely Delivery Are Redefining Real Estate Branding in India',
    url: 'https://propnewstime.com/latestnewsstories/MzE5MDM=/trust-transparency-and-timely-delivery-are-redefining-real-estate-branding-in-india',
  }),
  online(months.jun, {
    shot: '2026-06-passionate-in-marketing-trust-transparency',
    kind: 'Authored Article',
    source: 'Passionate in Marketing',
    headline: 'Trust, Transparency and Timely Delivery: The New Pillars of Real Estate Branding',
    url: 'https://www.passionateinmarketing.com/trust-transparency-and-timely-delivery-the-new-pillars-of-real-estate-branding/',
  }),
  online(months.jun, {
    shot: '2026-06-news-patrolling-trust-transparency',
    kind: 'Authored Article',
    source: 'News Patrolling',
    headline: 'Trust, Transparency and Timely Delivery: The New Pillars of Real Estate Branding',
    url: 'https://newspatrolling.com/trust-transparency-and-timely-delivery-the-new-pillars-of-real-estate-branding/',
  }),
  online(months.jun, {
    shot: '2026-06-menafn-trust-transparency',
    kind: 'Authored Article',
    source: 'Menafn',
    headline: 'Trust, Transparency and Timely Delivery: The New Pillars of Real Estate Branding',
    url: 'https://menafn.com/1111430057/Trust-Transparency-and-Timely-Delivery-The-New-Pillars-of-Real-Estate-Branding',
  }),

  // May 2026 (17 May – 18 Jun)
  print(months.may, {
    shot: '2026-05-toi-gurugram-affordable-equation',
    kind: 'Industry Story',
    source: 'The Times of India · Times Property, Gurugram',
    headline: 'Understanding the affordable equation',
    clipping: {
      byline: 'Rohan Patil, The Times of India',
      standfirst:
        'For millions of aspiring homeowners, affordability is becoming a moving target. The question now is whether policy reforms can help bring it back within reach.',
      excerpt: true,
      paragraphs: [
        'Land reforms',
        'Land cost is still one of the biggest contributors to housing prices. “The revival of the sector at scale needs state governments and planning authorities to enable reasonably priced land with proper infrastructure and connectivity,” mentions Himashu Luthra, managing director, Divine Vision Infratech.',
      ],
    },
  }),
  print(months.may, {
    shot: '2026-05-toi-chennai-affordable-equation',
    kind: 'Industry Story',
    source: 'The Times of India · Times Property, Chennai',
    headline: 'Understanding the affordable equation',
    clipping: {
      byline: 'Rohan Patil, The Times of India',
      standfirst:
        'For millions of aspiring homeowners, affordability is becoming a moving target. The question now is whether policy reforms can help bring it back within reach.',
      excerpt: true,
      paragraphs: [
        'Land reforms',
        'Land cost is still one of the biggest contributors to housing prices. “The revival of the sector at scale needs state governments and planning authorities to enable reasonably priced land with proper infrastructure and connectivity,” mentions Himashu Luthra, managing director, Divine Vision Infratech.',
      ],
    },
  }),
  print(months.may, {
    shot: '2026-05-toi-bangalore-affordable-equation',
    kind: 'Industry Story',
    source: 'The Times of India · Times Property, Bangalore',
    headline: 'Understanding the affordable equation',
    clipping: {
      byline: 'Rohan Patil, The Times of India',
      standfirst:
        'For millions of aspiring homeowners, affordability is becoming a moving target. The question now is whether policy reforms can help bring it back within reach.',
      excerpt: true,
      paragraphs: [
        'Land reforms',
        'Land cost is still one of the biggest contributors to housing prices. “The revival of the sector at scale needs state governments and planning authorities to enable reasonably priced land with proper infrastructure and connectivity,” mentions Himashu Luthra, managing director, Divine Vision Infratech.',
      ],
    },
  }),
  online(months.may, {
    shot: '2026-05-outlook-housing-market-mature-phase',
    kind: 'Industry Story',
    source: 'Outlook India',
    headline: 'India’s Housing Market Enters a Mature Phase',
    url: 'https://www.outlookindia.com/announcements/news-media-wire/indias-housing-market-enters-a-mature-phase',
  }),
  online(months.may, {
    shot: '2026-05-outlook-workforce-gap',
    kind: 'Industry Story',
    source: 'Outlook India',
    headline: 'Mind the Workforce Gap',
    url: 'https://www.outlookindia.com/announcements/news-media-wire/mind-the-workforce-gap',
  }),
];

/** Every press item, newest first. Both the home page and /newsroom read this,
 *  so a new entry can be added anywhere in the list above. */
export const pressByDate: PressItem[] = [...pressItems].sort((a, b) => b.date.localeCompare(a.date));

/** A print clipping by id, for its page at /newsroom/<id>. */
export function findClipping(id: string | undefined) {
  return pressItems.find((item) => item.id === id && item.clipping);
}

/** Where a story lives on the newsroom page. */
export function pressAnchor(item: PressItem) {
  return `press-${item.id}`;
}

const pressDateFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** "18 Nov 2026" from "2026-11-18". */
export function formatPressDate(iso: string) {
  return pressDateFormat.format(new Date(`${iso}T00:00:00`));
}

/** The item's period if it spans one, otherwise its date: what to show beside it. */
export function pressWhen(item: PressItem) {
  return item.period ?? formatPressDate(item.date);
}

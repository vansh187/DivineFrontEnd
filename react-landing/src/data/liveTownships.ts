import { journeyStops } from './journeyStops';
import { projectDetails, type ProjectSpec } from './projectDetails';

/** A bookable township, assembled from its page content (journeyStops) and its
 *  facts (projectDetails). Everything that lists live projects reads this. */
export interface LiveTownship {
  id: string;
  /** "OPS Divine Greens" */
  name: string;
  heading: string;
  headingEmphasis: string;
  town: string;
  locality: string;
  href: string;
  image: string;
  alt: string;
  blurb: string;
  specs: ProjectSpec[];
}

/** In projectDetails order. A project needs both entries to be listed. */
export const liveTownships: LiveTownship[] = projectDetails.flatMap((detail) => {
  const stop = journeyStops.find((s) => s.id === detail.id);
  if (!stop) return [];
  return [
    {
      id: detail.id,
      name: `${stop.heading} ${stop.headingEmphasis}`,
      heading: stop.heading,
      headingEmphasis: stop.headingEmphasis,
      town: detail.town,
      locality: detail.locality,
      href: `/residences/${detail.id}`,
      image: detail.card?.image ?? stop.heroSrc ?? stop.image.src,
      alt: stop.image.alt,
      blurb: detail.card?.blurb ?? stop.description,
      specs: detail.specs,
    },
  ];
});

/** Spec value by label, e.g. specValue(t, 'Total area') → "22 acres". */
export function specValue(township: LiveTownship, label: string) {
  return township.specs.find((spec) => spec.label === label)?.value ?? '—';
}

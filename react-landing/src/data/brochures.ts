import { liveTownships, type LiveTownship } from './liveTownships';

export interface Brochure {
  id: string;
  label: string;
  meta: string;
  href: string;
  fileName: string;
  /** Size of the PDF in public/, shown before someone downloads it on mobile
   *  data. brochures.test.ts fails if a file is replaced and this is not. */
  sizeBytes: number;
}

export const brochures = {
  surakshaEnclave: {
    id: 'suraksha-enclave',
    label: 'Suraksha Enclave',
    meta: 'Sector 15, Ganaur — plotted township brochure',
    href: '/brochures/suraksha-enclave-brochure.pdf',
    fileName: 'Suraksha-Enclave-Brochure.pdf',
    sizeBytes: 20153812,
  },
  divineVision: {
    id: 'divine-vision',
    label: 'Divine Vision Corporate Portfolio',
    meta: 'The complete group brochure — every township',
    href: '/brochures/divine-vision-portfolio.pdf',
    fileName: 'Divine-Vision-Group-Portfolio.pdf',
    sizeBytes: 36149601,
  },
  opsDivineGreens: {
    id: 'ops-divine-greens',
    label: 'OPS Divine Greens',
    meta: 'Karnal — plotted township brochure',
    href: '/brochures/ops-divine-greens-brochure.pdf',
    fileName: 'OPS-Divine-Greens-Brochure.pdf',
    sizeBytes: 6912778,
  },
} as const satisfies Record<string, Brochure>;

/** The group brochure, shown first in the brochure library. */
export const portfolioBrochure: Brochure = brochures.divineVision;

/**
 * Each township's own brochure, by township id. A new project shows up in the
 * brochure library once it is live (see liveTownships) and listed here.
 */
export const brochureByTownshipId: Record<string, Brochure> = {
  'suraksha-enclave': brochures.surakshaEnclave,
  'ops-divine-greens': brochures.opsDivineGreens,
};

export interface ProjectBrochure {
  township: LiveTownship;
  brochure: Brochure;
}

/** Live townships that have a brochure, in liveTownships order. */
export const projectBrochures: ProjectBrochure[] = liveTownships.flatMap((township) => {
  const brochure = brochureByTownshipId[township.id];
  return brochure ? [{ township, brochure }] : [];
});

/** Whether a project matches the library's search: by name, town or locality. */
export function matchesBrochureQuery({ township }: ProjectBrochure, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [township.name, township.town, township.locality].some((text) => text.toLowerCase().includes(needle));
}

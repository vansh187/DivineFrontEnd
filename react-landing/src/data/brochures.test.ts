import { describe, expect, it, vi } from 'vitest';
import {
  brochureByTownshipId,
  brochures,
  matchesBrochureQuery,
  portfolioBrochure,
  projectBrochures,
} from './brochures';
import { liveTownships } from './liveTownships';
import { fullMenu } from './navigation';

// The app's tsconfig has no Node types (they would leak into browser code), so
// the two Node calls this test needs are typed here.
const fs = await vi.importActual<{ statSync(path: string): { size: number } }>('node:fs');
const { cwd } = await vi.importActual<{ cwd(): string }>('node:process');
// Tests run from react-landing/, where public/ is.
const publicFile = (href: string) => `${cwd()}/public${href}`;

describe('brochures', () => {
  it('points every brochure at a PDF in public/ whose size is the one shown', () => {
    for (const brochure of Object.values(brochures)) {
      expect(brochure.href).toMatch(/^\/brochures\/.+\.pdf$/);
      expect(brochure.fileName).toMatch(/\.pdf$/);
      // Replaced a PDF? Put its new size in sizeBytes.
      expect(fs.statSync(publicFile(brochure.href)).size, brochure.href).toBe(brochure.sizeBytes);
    }
  });

  it('gives every live township with a brochure its own card, in liveTownships order', () => {
    const expected = liveTownships.filter((t) => brochureByTownshipId[t.id]).map((t) => t.id);
    expect(projectBrochures.map((item) => item.township.id)).toEqual(expected);
    expect(expected).toEqual(['ops-divine-greens', 'suraksha-enclave']);
    expect(projectBrochures.some((item) => item.brochure.id === portfolioBrochure.id)).toBe(false);
  });

  it('matches the search by name, town or locality, ignoring case and spaces', () => {
    const [ops, suraksha] = projectBrochures;
    expect(matchesBrochureQuery(ops, '')).toBe(true);
    expect(matchesBrochureQuery(ops, '   ')).toBe(true);
    expect(matchesBrochureQuery(ops, ' karnal ')).toBe(true);
    expect(matchesBrochureQuery(ops, 'OPS')).toBe(true);
    expect(matchesBrochureQuery(suraksha, 'sector 15')).toBe(true);
    expect(matchesBrochureQuery(suraksha, 'karnal')).toBe(false);
  });

  it('opens the brochure library from the full-screen menu', () => {
    const links = fullMenu.flatMap((item) => [...(item.subs ?? []), ...(item.link ? [item.link] : [])]);
    expect(links).toContainEqual({ label: 'Download Brochure', action: 'brochures' });
  });
});

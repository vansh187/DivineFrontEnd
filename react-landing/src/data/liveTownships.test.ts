import { describe, expect, it } from 'vitest';
import { journeyStops } from './journeyStops';
import { projectDetails } from './projectDetails';
import { liveTownships, specValue } from './liveTownships';
import { projectMenuLinks, fullMenu } from './navigation';

describe('liveTownships', () => {
  it('lists every project that has both details and page content, in projectDetails order', () => {
    const expected = projectDetails.filter((d) => journeyStops.some((s) => s.id === d.id)).map((d) => d.id);
    expect(liveTownships.map((t) => t.id)).toEqual(expected);
    expect(liveTownships.length).toBeGreaterThan(0);
  });

  it('gives each township what its home card needs', () => {
    for (const t of liveTownships) {
      expect(t.href).toBe(`/residences/${t.id}`);
      expect(t.image).toBeTruthy();
      expect(t.blurb).toBeTruthy();
      expect(t.town).toBeTruthy();
      for (const label of ['RERA no.', 'Total plots', 'Plot sizes', 'Total area']) {
        expect(specValue(t, label), `${t.id} is missing "${label}"`).not.toBe('—');
      }
    }
  });

  it('gives the full-screen menu "Our Projects" right after About Us, matching the header dropdown', () => {
    expect(fullMenu.map((item) => item.label).slice(0, 2)).toEqual(['About Us', 'Our Projects']);
    const projects = fullMenu.find((item) => item.label === 'Our Projects');
    expect(projects?.subs).toEqual(projectMenuLinks.map(({ label, href }) => ({ label, href })));
    expect(fullMenu.some((item) => item.label === 'Delivered')).toBe(false);
  });

  it('lists every live township under Residential Projects in the header dropdown', () => {
    const residential = projectMenuLinks.find((l) => l.label === 'Residential Projects');
    expect(residential?.href).toBe('/residences');
    for (const t of liveTownships) expect(residential?.note).toContain(t.name);
  });
});

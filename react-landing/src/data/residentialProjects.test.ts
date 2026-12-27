import { describe, expect, it, vi } from 'vitest';
import { liveTownships, specValue } from './liveTownships';
import { completedProjectGroups, ongoingProjects } from './residentialProjects';

const fs = await vi.importActual<{ existsSync(path: string): boolean }>('node:fs');
const { cwd } = await vi.importActual<{ cwd(): string }>('node:process');

describe('residentialProjects', () => {
  it('lists each ongoing project as a live township, so "Read more" opens its page', () => {
    for (const project of ongoingProjects) {
      expect(
        liveTownships.some((t) => t.id === project.id),
        project.id,
      ).toBe(true);
      expect(fs.existsSync(`${cwd()}/public${project.image}`), project.image).toBe(true);
      expect(project.alt).toBeTruthy();
    }
  });

  it('states the same area and plot count as the project pages', () => {
    for (const project of ongoingProjects) {
      const township = liveTownships.find((t) => t.id === project.id)!;
      const area = project.highlights.find((h) => /acres$/i.test(h));
      expect(area?.toLowerCase(), project.id).toBe(specValue(township, 'Total area').toLowerCase());
      const plots = project.highlights.find((h) => /plots$/i.test(h));
      if (plots) {
        expect(plots.match(/\d+/)?.[0]).toBe(specValue(township, 'Total plots').match(/\d+/)?.[0]);
      }
    }
  });

  it('lists the four completed projects in the client’s two groups', () => {
    expect(completedProjectGroups.map((g) => g.projects.map((p) => p.name))).toEqual([
      ['Divine City', 'Presidia Heights'],
      ['The Destination', 'Divine City Center'],
    ]);
  });
});

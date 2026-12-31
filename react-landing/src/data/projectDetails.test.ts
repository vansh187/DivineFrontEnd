import { describe, expect, it } from 'vitest';
import { projectDetails } from './projectDetails';

describe('project stories', () => {
  it('describe every amenity the project lists', () => {
    for (const project of projectDetails) {
      if (!project.story) continue;
      for (const amenity of project.amenities) {
        expect(project.story.amenityNotes[amenity], `${project.id}: ${amenity}`).toBeTruthy();
      }
    }
  });
});

import { describe, expect, it } from 'vitest';
import { amenityShape } from './AmenityIcon';
import { projectDetails } from '../data/projectDetails';

describe('amenityShape', () => {
  it('gives every listed amenity its own icon, not the fallback', () => {
    for (const project of projectDetails) {
      for (const amenity of project.amenities) {
        expect(amenityShape(amenity), `${project.id}: ${amenity}`).not.toBe('other');
      }
    }
  });

  it('tells play areas from parks and cycling from jogging', () => {
    expect(amenityShape("Two children's parks")).toBe('play');
    expect(amenityShape("Kids' play area")).toBe('play');
    expect(amenityShape('6+ landscaped parks')).toBe('park');
    expect(amenityShape('Cycling track')).toBe('cycling');
    expect(amenityShape('Jogging track')).toBe('jogging');
  });

  it('falls back for a name it does not know', () => {
    expect(amenityShape('Helipad')).toBe('other');
  });
});

import { describe, expect, it } from 'vitest';
import { istDayPart, istHour } from './istGreeting';

// IST is UTC+5:30, so each case is given as the UTC instant for the IST time named.
const ist = (hh: number, mm: number) => new Date(Date.UTC(2026, 11, 1, hh, mm) - 330 * 60_000);

describe('istGreeting', () => {
  it('reads the hour in IST regardless of the machine timezone', () => {
    expect(istHour(ist(0, 0))).toBe(0);
    expect(istHour(ist(9, 15))).toBe(9);
    expect(istHour(ist(23, 59))).toBe(23);
  });

  it.each([
    [4, 59, 'evening'],
    [5, 0, 'morning'],
    [11, 59, 'morning'],
    [12, 0, 'afternoon'],
    [16, 59, 'afternoon'],
    [17, 0, 'evening'],
    [23, 30, 'evening'],
  ] as const)('%i:%i IST is %s', (hh, mm, part) => {
    expect(istDayPart(ist(hh, mm))).toBe(part);
  });
});

export type DayPart = 'morning' | 'afternoon' | 'evening';

/** Hour of day (0–23) in India Standard Time, whatever the visitor's own timezone. */
export function istHour(date: Date = new Date()): number {
  const hour = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return Number(hour) % 24;
}

/** Morning 5:00–11:59, afternoon 12:00–16:59, evening 17:00–4:59 (IST). */
export function istDayPart(date: Date = new Date()): DayPart {
  const hour = istHour(date);
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  return 'evening';
}

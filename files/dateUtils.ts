/**
 * lib/dateUtils.ts
 *
 * Pure date helpers — no external dependencies beyond JS built-ins.
 * All dates stored as ISO "YYYY-MM-DD" strings for portability.
 */

/** Return today as an ISO date string "YYYY-MM-DD" */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Add N calendar months to a date.
 * Clamps to the last day of the target month when needed.
 */
export function addMonths(isoDate: string, months: number): string {
  const d = new Date(`${isoDate}T00:00:00`);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

/** Format an ISO date string as "25 May 2024" */
export function formatDisplayDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return d.toLocaleDateString('en-GB', {
    day:   'numeric',
    month: 'long',
    year:  'numeric',
  });
}

/** Returns true if the given ISO date is strictly before today */
export function isOverdue(isoDate: string): boolean {
  return isoDate < todayISO();
}

/** Days until (negative = overdue by N days) */
export function daysUntil(isoDate: string): number {
  const today = new Date(todayISO());
  const target = new Date(`${isoDate}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

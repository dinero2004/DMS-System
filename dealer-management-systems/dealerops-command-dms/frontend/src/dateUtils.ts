/**
 * Format a Date as a calendar date in the user's local timezone.
 *
 * Date inputs and calendar grid cells represent a civil day, not a UTC instant.
 * Using toISOString() here can move that day backwards or forwards depending on
 * the user's timezone.
 */
export function toLocalDateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function localDateFromIso(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso.slice(0, 10) : toLocalDateString(date)
}

export function localTimeFromIso(iso: string, fallback: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return fallback
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

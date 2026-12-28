/** Turns "2026-12-26" into "26 Dec 2026". */
export function formatDate(isoDate) {
  // Adding a time stops the browser from shifting the date by time zone.
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

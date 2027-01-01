const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date, style: 'long' | 'short' = 'long'): string {
  return style === 'short' ? shortDateFormatter.format(date) : dateFormatter.format(date);
}

export function toIsoDate(date: Date): string {
  return date.toISOString();
}

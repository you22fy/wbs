const DAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"];

export function getDayLabel(date: Date): string {
  return DAY_LABELS[date.getDay()];
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function generateDateRange(minDate: string, maxDate: string): Date[] {
  const dates: Date[] = [];
  const start = new Date(minDate + "T00:00:00");
  const end = new Date(maxDate + "T00:00:00");
  const current = new Date(start);
  while (current <= end) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

export function formatDate(date: string | null): string {
  if (!date) return "";
  return date; // YYYY-MM-DD format
}

export function daysBetween(startDate: string, dateToCheck: string): number {
  const start = new Date(startDate + "T00:00:00");
  const check = new Date(dateToCheck + "T00:00:00");
  return Math.round((check.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + "T00:00:00");
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

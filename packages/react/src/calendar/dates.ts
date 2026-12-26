// YYYY-MM-DD values are calendar days. UTC arithmetic keeps one day equal to 24 hours.
export const dayMs = 86_400_000;

export function localToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function iso(date: Date) {
  if (date.getUTCFullYear() < 1) return '0001-01-01';
  if (date.getUTCFullYear() > 9999) return '9999-12-31';
  return date.toISOString().slice(0, 10);
}

export function shiftDays(day: string, amount: number) {
  return iso(new Date(Date.parse(day) + amount * dayMs));
}

export function shiftMonth(day: string, amount: number) {
  const date = new Date(day);
  const target = date.getUTCMonth() + amount;
  const originalDay = date.getUTCDate();
  date.setUTCMonth(target + 1, 0);
  date.setUTCDate(Math.min(originalDay, date.getUTCDate()));
  return iso(date);
}

export function weekday(day: string, weekStartsOn: 0 | 1) {
  return (new Date(day).getUTCDay() + 7 - weekStartsOn) % 7;
}

export function monthWeeks(month: string, weekStartsOn: 0 | 1) {
  const weeks: string[][] = [];
  if (!month) return weeks;
  const first = `${month}-01`;
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const offset = weekday(first, weekStartsOn);
  const count = last.getUTCDate();
  for (let start = 1 - offset; start <= count; start += 7) {
    const row: string[] = [];
    for (let day = start; day < start + 7; day++) {
      row.push(day < 1 || day > count ? '' : `${month}-${String(day).padStart(2, '0')}`);
    }
    weeks.push(row);
  }
  return weeks;
}

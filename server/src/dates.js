import { AppError } from './errors.js';

export function isDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function parseDateString(value, label = 'date') {
  if (!isDateString(value)) throw new AppError(400, `Please enter a valid ${label} in YYYY-MM-DD format.`);
  const [year, month, day] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export function todayString() {
  return formatDate(new Date());
}

export function assertNotFuture(value) {
  if (value > todayString()) throw new AppError(400, 'Date cannot be in the future.');
}

export function getReportRange(type, selectedDate) {
  const date = parseDateString(selectedDate, 'report date');
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  if (type === 'daily') return { start: selectedDate, end: selectedDate };
  if (type === 'month-to-date') {
    return { start: `${year}-${String(month + 1).padStart(2, '0')}-01`, end: selectedDate };
  }
  if (type === 'monthly') {
    const previousMonth = new Date(Date.UTC(year, month, 0));
    return {
      start: `${previousMonth.getUTCFullYear()}-${String(previousMonth.getUTCMonth() + 1).padStart(2, '0')}-01`,
      end: formatDate(previousMonth)
    };
  }
  throw new AppError(400, 'Unknown report type.');
}

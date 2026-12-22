import { getReportRange, parseDateString } from './dates.js';
import { SLOT_LABELS } from './validation.js';

function summarize(readings) {
  const count = readings.length;
  if (!count) return { count: 0, highest: null, lowest: null, average: null, empty: true };
  const values = readings.map((reading) => reading.value);
  return {
    count,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Math.round((values.reduce((sum, value) => sum + value, 0) / count) * 10) / 10,
    empty: false
  };
}

function serialize(reading) {
  return {
    id: reading.id,
    date: reading.date.toISOString().slice(0, 10),
    slot: reading.slot,
    slotLabel: SLOT_LABELS[reading.slot],
    value: reading.value
  };
}

export function createReportService(prisma) {
  return async (userId, type, selectedDate) => {
    const range = getReportRange(type, selectedDate);
    const readings = await prisma.reading.findMany({
      where: { userId, date: { gte: parseDateString(range.start), lte: parseDateString(range.end) } },
      orderBy: [{ date: 'asc' }, { slot: 'asc' }]
    });
    return { type, selectedDate, range, summary: summarize(readings), readings: readings.map(serialize) };
  };
}

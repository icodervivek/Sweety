import { AppError } from './errors.js';
import { parseDateString } from './dates.js';
import { SLOT_LABELS, validateReadingInput } from './validation.js';

function serializeReading(reading) {
  return {
    id: reading.id,
    date: reading.date.toISOString().slice(0, 10),
    slot: reading.slot,
    slotLabel: SLOT_LABELS[reading.slot],
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt
  };
}

async function ensureLimits(tx, userId, data, excludedId) {
  const duplicate = await tx.reading.findFirst({
    where: { userId, date: parseDateString(data.date), slot: data.slot, ...(excludedId ? { id: { not: excludedId } } : {}) }
  });
  if (duplicate) {
    const label = SLOT_LABELS[data.slot];
    const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
    throw new AppError(409, `You already have ${article} ${label} reading for this date.`);
  }
  const count = await tx.reading.count({
    where: { userId, date: parseDateString(data.date), ...(excludedId ? { id: { not: excludedId } } : {}) }
  });
  if (count >= 4) throw new AppError(409, 'You can add only 4 readings per day.');
}

export function createReadingService(prisma) {
  return {
    async create(userId, input) {
      const data = validateReadingInput(input);
      const reading = await prisma.$transaction(async (tx) => {
        await ensureLimits(tx, userId, data);
        return tx.reading.create({ data: { userId, date: parseDateString(data.date), slot: data.slot, value: data.value } });
      });
      return serializeReading(reading);
    },
    async list(userId, from, to) {
      const where = { userId };
      if (from || to) where.date = { ...(from ? { gte: parseDateString(from, 'from date') } : {}), ...(to ? { lte: parseDateString(to, 'to date') } : {}) };
      const readings = await prisma.reading.findMany({ where, orderBy: [{ date: 'desc' }, { slot: 'asc' }] });
      return readings.map(serializeReading);
    },
    async listPage(userId, from, to, page = 1, limit = 20) {
      const parsedPage = Number(page);
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedPage) || parsedPage < 1) throw new AppError(400, 'Page must be a positive whole number.');
      if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) throw new AppError(400, 'Limit must be between 1 and 100.');
      const where = { userId };
      if (from || to) where.date = { ...(from ? { gte: parseDateString(from, 'from date') } : {}), ...(to ? { lte: parseDateString(to, 'to date') } : {}) };
      const [total, readings] = await Promise.all([
        prisma.reading.count({ where }),
        prisma.reading.findMany({ where, orderBy: [{ date: 'desc' }, { slot: 'asc' }], skip: (parsedPage - 1) * parsedLimit, take: parsedLimit })
      ]);
      return { readings: readings.map(serializeReading), pagination: { page: parsedPage, limit: parsedLimit, total, totalPages: Math.ceil(total / parsedLimit) } };
    },
    async update(userId, id, input) {
      const current = await prisma.reading.findFirst({ where: { id, userId } });
      if (!current) throw new AppError(404, 'Reading not found.');
      const existing = { ...current, date: current.date.toISOString().slice(0, 10) };
      const data = validateReadingInput(input, existing);
      const reading = await prisma.$transaction(async (tx) => {
        await ensureLimits(tx, userId, data, id);
        return tx.reading.update({ where: { id }, data: { date: parseDateString(data.date), slot: data.slot, value: data.value } });
      });
      return serializeReading(reading);
    },
    async remove(userId, id) {
      const current = await prisma.reading.findFirst({ where: { id, userId } });
      if (!current) throw new AppError(404, 'Reading not found.');
      await prisma.reading.delete({ where: { id } });
    }
  };
}

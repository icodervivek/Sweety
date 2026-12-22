import { describe, expect, it } from 'vitest';
import { createReadingService } from './readings.js';

function fakeDb(initial = []) {
  const rows = initial.map((row, index) => ({ id: row.id || `reading-${index + 1}`, createdAt: new Date(), updatedAt: new Date(), ...row }));
  const matches = (row, where) => Object.entries(where).every(([key, expected]) => {
    if (key === 'id' && expected?.not) return row.id !== expected.not;
    if (key === 'date' && expected instanceof Date) return row.date.getTime() === expected.getTime();
    if (key === 'date' && expected?.gte) return row.date >= expected.gte && (!expected.lte || row.date <= expected.lte);
    return row[key] === expected;
  });
  const reading = {
    async findFirst({ where }) { return rows.find((row) => matches(row, where)) || null; },
    async count({ where }) { return rows.filter((row) => matches(row, where)).length; },
    async findMany({ where, orderBy, skip = 0, take }) {
      const result = rows.filter((row) => matches(row, where)).sort((a, b) => a.date - b.date || a.slot.localeCompare(b.slot));
      return take === undefined ? result : result.slice(skip, skip + take);
    },
    async create({ data }) { const row = { id: `reading-${rows.length + 1}`, createdAt: new Date(), updatedAt: new Date(), ...data }; rows.push(row); return row; },
    async update({ where, data }) { const row = rows.find((item) => item.id === where.id); Object.assign(row, data, { updatedAt: new Date() }); return row; },
    async delete({ where }) { const index = rows.findIndex((item) => item.id === where.id); rows.splice(index, 1); }
  };
  return { reading, async $transaction(callback) { return callback({ reading }); } };
}

describe('reading service', () => {
  const base = { date: '2026-10-15', slot: 'AFTER_LUNCH', value: 120 };

  it('creates, lists, updates, and deletes only the requested user records', async () => {
    const service = createReadingService(fakeDb());
    const created = await service.create('user-1', base);
    expect(created.slotLabel).toBe('After lunch');
    expect((await service.list('user-1', '2026-10-15', '2026-10-15'))).toHaveLength(1);
    expect(await service.list('user-2')).toHaveLength(0);
    const updated = await service.update('user-1', created.id, { value: 130 });
    expect(updated.value).toBe(130);
    await service.remove('user-1', created.id);
    expect(await service.list('user-1')).toHaveLength(0);
  });

  it('rejects duplicate slots and a fifth daily reading', async () => {
    const service = createReadingService(fakeDb());
    const first = await service.create('user-1', { ...base, slot: 'MORNING' });
    const second = await service.create('user-1', base);
    await expect(service.create('user-1', base)).rejects.toThrow('You already have an After lunch reading for this date.');
    await expect(service.update('user-1', second.id, { slot: 'MORNING' })).rejects.toThrow('You already have a Morning (fasting) reading for this date.');
    for (const slot of ['AFTER_BREAKFAST', 'AFTER_DINNER']) await service.create('user-1', { ...base, slot });
    await expect(service.update('user-1', first.id, { slot: 'AFTER_BREAKFAST' })).rejects.toThrow('You already have an After breakfast reading for this date.');
  });

  it('returns paginated readings with metadata', async () => {
    const db = fakeDb();
    const service = createReadingService(db);
    await service.create('user-1', { ...base, slot: 'MORNING' });
    await service.create('user-1', { ...base, slot: 'AFTER_BREAKFAST' });
    const result = await service.listPage('user-1', undefined, undefined, 2, 1);
    expect(result.readings).toHaveLength(1);
    expect(result.pagination).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 });
  });
});

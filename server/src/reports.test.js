import { describe, expect, it } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from './app.js';
import { config } from './config.js';
import { createReportService } from './reports.js';

function fakeDb(rows) {
  return { reading: { async findMany({ where }) {
    return rows.filter((row) => row.userId === where.userId && row.date >= where.date.gte && row.date <= where.date.lte).sort((a, b) => a.date - b.date);
  } } };
}

const row = (userId, date, slot, value, id) => ({ userId, id, date: new Date(`${date}T00:00:00.000Z`), slot, value });

describe('report service', () => {
  const db = fakeDb([
    row('user-1', '2026-10-01', 'MORNING', 100, 'a'),
    row('user-1', '2026-10-15', 'AFTER_LUNCH', 121, 'b'),
    row('user-1', '2026-09-30', 'AFTER_DINNER', 80, 'c'),
    row('user-2', '2026-10-10', 'MORNING', 600, 'other')
  ]);
  const service = createReportService(db);

  it('calculates daily metrics and includes daily details', async () => {
    const report = await service('user-1', 'daily', '2026-10-15');
    expect(report.summary).toMatchObject({ count: 1, highest: 121, lowest: 121, average: 121, empty: false });
    expect(report.readings[0].slotLabel).toBe('After lunch');
  });

  it('calculates month-to-date and previous-month ranges with ownership isolation', async () => {
    const monthToDate = await service('user-1', 'month-to-date', '2026-10-15');
    expect(monthToDate.range).toEqual({ start: '2026-10-01', end: '2026-10-15' });
    expect(monthToDate.summary).toMatchObject({ count: 2, highest: 121, lowest: 100, average: 110.5 });
    expect(monthToDate.readings).toHaveLength(2);
    const previous = await service('user-1', 'monthly', '2026-10-15');
    expect(previous.range).toEqual({ start: '2026-09-01', end: '2026-09-30' });
    expect(previous.summary.count).toBe(1);
    const empty = await service('user-1', 'daily', '2026-10-14');
    expect(empty.summary).toMatchObject({ count: 0, empty: true, average: null });
  });

  it('serves all report types through authenticated endpoints', async () => {
    const app = createApp({ db });
    const token = jwt.sign({ sub: 'user-1' }, config.jwtSecret);
    for (const type of ['daily', 'month-to-date', 'monthly']) {
      const response = await request(app).get(`/api/reports/${type}?date=2026-10-15`).set('Authorization', `Bearer ${token}`);
      expect(response.status).toBe(200);
      expect(response.body.type).toBe(type);
    }
  });
});

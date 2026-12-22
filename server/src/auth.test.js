import request from 'supertest';
import { describe, expect, it } from 'vitest';
import bcrypt from 'bcryptjs';
import { createApp } from './app.js';

function fakeDb() {
  const users = [];
  return {
    user: {
      async create({ data }) {
        if (users.some((user) => user.email === data.email)) {
          const error = new Error('duplicate');
          error.code = 'P2002';
          throw error;
        }
        const user = { id: `user-${users.length + 1}`, ...data };
        users.push(user);
        return user;
      },
      async findUnique({ where }) {
        return users.find((user) => (where.email ? user.email === where.email : user.id === where.id)) || null;
      }
    }
  };
}

describe('authentication API', () => {
  it('registers without exposing the password hash and rejects duplicate email', async () => {
    const app = createApp({ db: fakeDb() });
    const payload = { name: 'Ada', email: 'ada@example.com', password: 'password123' };
    const first = await request(app).post('/api/auth/register').send(payload);
    expect(first.status).toBe(201);
    expect(first.body.user).toEqual({ id: 'user-1', name: 'Ada', email: 'ada@example.com' });
    expect(JSON.stringify(first.body)).not.toContain('passwordHash');

    const duplicate = await request(app).post('/api/auth/register').send(payload);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toContain('already exists');
  });

  it('logs in with a token and uses one generic invalid-credential response', async () => {
    const db = fakeDb();
    await db.user.create({ data: { id: 'user-1', name: 'Ada', email: 'ada@example.com', passwordHash: await bcrypt.hash('password123', 12) } });
    const app = createApp({ db });
    const success = await request(app).post('/api/auth/login').send({ email: 'ada@example.com', password: 'password123' });
    expect(success.status).toBe(200);
    expect(success.body.token).toEqual(expect.any(String));
    expect(success.body.user.email).toBe('ada@example.com');

    const wrongPassword = await request(app).post('/api/auth/login').send({ email: 'ada@example.com', password: 'wrongpass' });
    const unknownEmail = await request(app).post('/api/auth/login').send({ email: 'missing@example.com', password: 'wrongpass' });
    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('rejects protected requests without a token', async () => {
    const response = await request(createApp({ db: fakeDb() })).get('/api/readings');
    expect(response.status).toBe(401);
    expect(response.body.readings).toBeUndefined();

    const invalid = await request(createApp({ db: fakeDb() })).get('/api/readings').set('Authorization', 'Bearer invalid-token');
    expect(invalid.status).toBe(401);
  });

  it('restores the authenticated user from a valid token', async () => {
    const db = fakeDb();
    await db.user.create({ data: { id: 'user-1', name: 'Ada', email: 'ada@example.com', passwordHash: await bcrypt.hash('password123', 12) } });
    const app = createApp({ db });
    const login = await request(app).post('/api/auth/login').send({ email: 'ada@example.com', password: 'password123' });
    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({ id: 'user-1', name: 'Ada', email: 'ada@example.com' });
  });
});

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

jest.setTimeout(20000);

let token;

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
  const res = await request(app).post('/api/auth/register').send({
    name: 'DevOps Tester',
    email: 'tester@example.com',
    password: 'password123',
  });
  token = res.body.token;
});

afterAll(async () => {
  await closeTestDB();
});

describe('Incidents API (/api/incidents)', () => {
  const validIncident = {
    title: 'Checkout API 502 errors',
    description: 'Users seeing 502 Bad Gateway on /api/checkout since 09:30 UTC.',
    service: 'checkout-api',
    severity: 'Critical',
    status: 'Open',
    assignee: 'On-call SRE',
  };

  test('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.status).toBe(401);
  });

  test('POST /api/incidents creates an incident and rejects invalid payload', async () => {
    const bad = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Hi' });
    expect(bad.status).toBe(400);

    const created = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send(validIncident);

    expect(created.status).toBe(201);
    expect(created.body.data.title).toBe(validIncident.title);
    expect(created.body.data.severity).toBe('Critical');
  });

  test('POST /api/incidents rejects missing title and invalid severity', async () => {
    const missingTitle = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        description: 'A complete incident description.',
        service: 'checkout-api',
        severity: 'Critical',
      });
    expect(missingTitle.status).toBe(400);
    expect(missingTitle.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'title' }),
      ])
    );

    const invalidSeverity = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validIncident,
        severity: 'Catastrophic',
      });
    expect(invalidSeverity.status).toBe(400);
    expect(invalidSeverity.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'severity' }),
      ])
    );
  });

  test('GET /api/incidents supports search, filtering, and pagination', async () => {
    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send(validIncident);

    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Redis cache latency spike',
        description: 'P99 latency increased above 250ms on eu-west cluster.',
        service: 'cache-worker',
        severity: 'Low',
        status: 'Resolved',
      });

    const filtered = await request(app)
      .get('/api/incidents?status=Open&severity=Critical&search=checkout')
      .set('Authorization', `Bearer ${token}`);

    expect(filtered.status).toBe(200);
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].service).toBe('checkout-api');
    expect(filtered.body.pagination.total).toBe(1);
  });

  test('GET / PATCH / DELETE /api/incidents/:id handle CRUD and 404/400', async () => {
    const created = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send(validIncident);
    const id = created.body.data._id;

    const fetched = await request(app)
      .get(`/api/incidents/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.title).toBe(validIncident.title);

    const updated = await request(app)
      .patch(`/api/incidents/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'In Progress' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('In Progress');

    const deleted = await request(app)
      .delete(`/api/incidents/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleted.status).toBe(200);

    const afterDelete = await request(app)
      .get(`/api/incidents/${id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDelete.status).toBe(404);

    const invalidId = await request(app)
      .get('/api/incidents/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);
    expect(invalidId.status).toBe(400);

    const missingId = new mongoose.Types.ObjectId();
    const notFoundRes = await request(app)
      .get(`/api/incidents/${missingId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(notFoundRes.status).toBe(404);
  });

  test('rejects repeated search query params with 400', async () => {
    const badSearch = await request(app)
      .get('/api/incidents?search=one&search=two')
      .set('Authorization', `Bearer ${token}`);
    expect(badSearch.status).toBe(400);
  });

  test('prevents another user from updating or deleting an incident', async () => {
    const created = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${token}`)
      .send(validIncident);
    const id = created.body.data._id;

    const otherUser = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: 'other@example.com',
      password: 'password123',
    });
    const otherToken = otherUser.body.token;

    const forbiddenUpdate = await request(app)
      .patch(`/api/incidents/${id}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ status: 'Resolved' });
    expect(forbiddenUpdate.status).toBe(403);

    const forbiddenDelete = await request(app)
      .delete(`/api/incidents/${id}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(forbiddenDelete.status).toBe(403);
  });
});

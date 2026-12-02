import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './../src/app.module.js';

/**
 * Runs against the real AppModule and MySQL, so it needs the
 * CreateUsersAndSessions migration applied and permission to insert and
 * delete the rows this suite creates.
 */
describe('auth (e2e)', () => {
  const email = `e2e-${Date.now()}@example.com`;
  const password = 'secret123';
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    dataSource = app.get(DataSource);

    await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({ name: 'Prueba E2E', email, password })
      .expect(201);
  });

  afterAll(async () => {
    // Only the rows this suite created.
    await dataSource.query(
      'DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE email = ?)',
      [email],
    );
    await dataSource.query('DELETE FROM users WHERE email = ?', [email]);
    await app.close();
  });

  it('signs in, keeps the session, and signs out', async () => {
    const signIn = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email, password })
      .expect(200);

    expect(signIn.body).toMatchObject({ name: 'Prueba E2E', email });
    expect(signIn.body).not.toHaveProperty('passwordHash');

    const setCookie = signIn.headers['set-cookie'];
    const rawCookie = Array.isArray(setCookie) ? setCookie[0] : setCookie;
    const cookie = rawCookie?.split(';')[0];
    expect(cookie).toContain('sid=');

    // Sent explicitly: the session cookie is Secure, so an HTTP agent would
    // otherwise refuse to store it. Browsers accept it on http://localhost.
    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie!)
      .expect(200);
    expect(me.body).toMatchObject({ name: 'Prueba E2E', email });

    await request(app.getHttpServer())
      .post('/auth/sign-out')
      .set('Cookie', cookie!)
      .expect(204);
    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookie!)
      .expect(401);
  });

  it('rejects a duplicate address with 409, ignoring case', async () => {
    await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({ name: 'Otra', email: email.toUpperCase(), password })
      .expect(409);
  });

  it('answers wrong password and unknown address identically', async () => {
    const wrongPassword = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email, password: 'not-the-password' })
      .expect(401);

    const unknownAddress = await request(app.getHttpServer())
      .post('/auth/sign-in')
      .send({ email: 'nobody@example.com', password })
      .expect(401);

    expect(unknownAddress.body).toEqual(wrongPassword.body);
  });

  it('validates the request body', async () => {
    await request(app.getHttpServer())
      .post('/auth/sign-up')
      .send({ name: 'A', email: 'not-an-email', password: 'short' })
      .expect(400);
  });
});

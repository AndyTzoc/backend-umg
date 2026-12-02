import { describe, expect, it } from 'vitest';
import { signInSchema, signUpSchema } from './auth.schemas.js';

describe('auth schemas', () => {
  it('trims the name and normalises the email on sign-up', () => {
    const parsed = signUpSchema.parse({
      name: '  Ana López ',
      email: '  ANA@Example.COM ',
      password: 'secret123',
    });

    expect(parsed).toEqual({
      name: 'Ana López',
      email: 'ana@example.com',
      password: 'secret123',
    });
  });

  it('rejects a blank name, an invalid email and a short password', () => {
    const result = signUpSchema.safeParse({
      name: '   ',
      email: 'not-an-email',
      password: 'short',
    });

    expect(result.success).toBe(false);
  });

  it('rejects a password over 128 characters', () => {
    expect(
      signUpSchema.safeParse({
        name: 'Ana',
        email: 'ana@example.com',
        password: 'x'.repeat(129),
      }).success,
    ).toBe(false);
  });

  it('accepts a shorter password on sign-in so older accounts still work', () => {
    const parsed = signInSchema.parse({
      email: 'ANA@Example.COM',
      password: 'old-pass',
    });

    expect(parsed).toEqual({
      email: 'ana@example.com',
      password: 'old-pass',
    });
  });
});

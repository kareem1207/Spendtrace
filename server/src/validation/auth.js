const { z } = require('zod');
const { preferences } = require('../../shared/currencies.mjs');

const email = z.string().trim().toLowerCase().pipe(z.email());

// bcrypt ignores bytes after the first 72. Reject those passwords explicitly.
const password = z.string()
  .min(8, 'Use at least 8 characters.')
  .refine(value => Buffer.byteLength(value) <= 72, 'Use 72 bytes or fewer.');

const login = z.object({ email, password });
const register = login.extend({
  name: z.string().trim().min(1, 'Enter your name.'),
});

const currency = z.object({ displayCurrency: z.enum(preferences) });

module.exports = { email, login, register, currency };

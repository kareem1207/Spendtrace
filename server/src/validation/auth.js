const { z } = require('zod');
const { preferences } = require('../../shared/currencies.mjs');

const email = z.string().trim().toLowerCase().pipe(z.email());

// bcrypt ignores bytes after the first 72. Reject those passwords explicitly.
const password = z.string()
  .min(8, 'Use at least 8 characters.')
  .refine(value => Buffer.byteLength(value) <= 72, 'Use 72 bytes or fewer.');

const login = z.object({ email, password });
const profile = z.object({
  name: z.string().trim().min(1, 'Enter your name.'),
});
const register = login.extend(profile.shape);

const currency = z.object({ displayCurrency: z.enum(preferences) });

module.exports = { email, login, register, profile, currency };

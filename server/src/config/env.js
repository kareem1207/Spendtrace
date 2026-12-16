const path = require('node:path');
const { z } = require('zod');

// Tests supply an isolated database and throwaway credentials.
if (process.env.NODE_ENV !== 'test') {
  require('dotenv').config({
    path: path.resolve(__dirname, '../../../.env'),
    quiet: true,
  });
}

function isWebOrigin(value) {
  if (!URL.canParse(value)) {
    return false;
  }
  const url = new URL(value);
  return url.origin === value.replace(/\/$/, '');
}

const settings = z.object({
  MONGODB_CONNECTION_STRING: z.string().trim().min(1),
  // HS256 requires a signing key of at least 256 bits.
  JWT_SECRET: z.string().trim().refine(value => Buffer.byteLength(value) >= 32),
  CLIENT_URL: z.url({ protocol: /^https?$/ })
    .refine(isWebOrigin)
    .transform(value => new URL(value).origin),
  PORT: z.preprocess(
    value => value || 5000,
    z.coerce.number().int().min(1).max(65535)
  ),
});

const result = settings.safeParse(process.env);
if (!result.success) {
  const keys = result.error.issues.map(issue => issue.path[0]);
  console.error('Missing or invalid settings:', keys.join(', '));
  if (keys.includes('JWT_SECRET')) {
    console.error('Use a randomly generated JWT_SECRET of at least 32 bytes.');
  }
  process.exit(1);
}

module.exports = result.data;

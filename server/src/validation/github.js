const { z } = require('zod');

const repository = z.string().trim()
  .transform(value => value.replace(/^https:\/\/github\.com\//i, '').replace(/\/$/, '').replace(/\.git$/i, ''))
  .refine(value => /^[a-zA-Z0-9-]{1,39}\/[a-zA-Z0-9._-]{1,100}$/.test(value)
    && !/\/\.{1,2}$/.test(value), 'Enter owner/repository or a GitHub HTTPS repository URL.');

const sync = z.object({ token: z.string().trim().max(512).optional() });
const link = sync.extend({ repo: repository });

module.exports = { sync, link };

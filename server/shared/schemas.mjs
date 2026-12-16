import { z } from 'zod';

const dimension = z.string().trim().max(250);
const filters = z.object({
  start: z.iso.date().optional(),
  end: z.iso.date().optional(),
  provider: dimension.optional(),
  service: dimension.optional(),
  account: dimension.optional(),
  region: dimension.optional(),
}).refine(input => !input.start || !input.end || input.start <= input.end,
  'Start date must be on or before the end date.');

const budget = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use a valid month.'),
  service: dimension.default(''),
  amount: z.number().positive().max(1e12).multipleOf(0.01),
  threshold: z.number().int().min(1).max(100).default(80),
});

const repository = z.string().trim()
  .transform(value => value.replace(/^https:\/\/github\.com\//i, '').replace(/\/$/, '').replace(/\.git$/i, ''))
  .refine(value => /^[a-zA-Z0-9-]{1,39}\/[a-zA-Z0-9._-]{1,100}$/.test(value)
    && !/\/\.{1,2}$/.test(value), 'Enter owner/repository or a GitHub HTTPS repository URL.');

const sync = z.object({ token: z.string().trim().max(512).optional() });
const link = sync.extend({ repo: repository });

export { budget, filters, sync, link };

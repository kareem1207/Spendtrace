const { Router } = require('express');
const { z } = require('zod');
const billing = require('../controllers/billing');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const uploadCsv = require('../middleware/uploadCsv');
const { budget } = require('../../shared/schemas.mjs');

const router = Router({ mergeParams: true });
const member = requireRole();
const editor = requireRole('admin', 'finance');
const validId = validate(z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID.') }), 'params');

router.get('/analytics', member, billing.report);
router.get('/imports', member, billing.list);
router.post('/imports', editor, uploadCsv, billing.upload);
router.delete('/imports/:id', editor, validId, billing.remove);

router.post('/budgets', editor, validate(budget), billing.saveBudget);
router.put('/budgets/:id', editor, validId, validate(budget), billing.saveBudget);
router.delete('/budgets/:id', editor, validId, billing.removeBudget);

module.exports = router;

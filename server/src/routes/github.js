const { Router } = require('express');
const github = require('../controllers/github');
const schemas = require('../../shared/schemas.mjs');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');

const router = Router({ mergeParams: true });
const admin = requireRole('admin');

router.get('/', requireRole(), github.history);
router.put('/', admin, validate(schemas.link), github.link);
router.post('/sync', admin, validate(schemas.sync), github.refresh);
router.delete('/', admin, github.unlink);

module.exports = router;

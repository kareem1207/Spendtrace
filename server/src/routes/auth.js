const { Router } = require('express');
const auth = require('../controllers/auth');
const schemas = require('../validation/auth');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/requireAuth');

const router = Router();

router.post('/register', validate(schemas.register), auth.register);
router.post('/login', validate(schemas.login), auth.login);
router.get('/me', requireAuth, auth.me);
router.patch('/me', requireAuth, validate(schemas.profile), auth.rename);
router.patch('/currency', requireAuth, validate(schemas.currency), auth.saveCurrency);

module.exports = router;

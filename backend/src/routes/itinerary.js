const express = require('express');
const { authenticate } = require('../middleware/auth');
const { generate, regenerateDayHandler } = require('../controllers/itineraryController');

const router = express.Router();

router.use(authenticate);

function wrap(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

router.post('/generate/:id', wrap(generate));
router.post('/regenerate-day/:id', wrap(regenerateDayHandler));

module.exports = router;

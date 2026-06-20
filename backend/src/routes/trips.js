const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  getTrips,
  getTrip,
  createTrip,
  updateTrip,
  deleteTrip,
  updateActivity,
  addActivity,
} = require('../controllers/tripController');

const router = express.Router();

// All trip routes require authentication
router.use(authenticate);

function wrap(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

router.get('/', wrap(getTrips));
router.post('/', wrap(createTrip));
router.get('/:id', wrap(getTrip));
router.patch('/:id', wrap(updateTrip));
router.delete('/:id', wrap(deleteTrip));

// Activity management
router.post('/:id/days/:dayIndex/activities', wrap(addActivity));
router.put('/:id/days/:dayIndex/activities/:activityIndex', wrap(updateActivity));
router.delete('/:id/days/:dayIndex/activities/:activityIndex', wrap(updateActivity));

module.exports = router;

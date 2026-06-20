const Trip = require('../models/Trip');

const getTrips = async (req, res) => {
  const trips = await Trip.find({ user: req.user._id })
    .select('title destination numberOfDays budget interests status createdAt updatedAt tripVibe')
    .sort({ updatedAt: -1 });

  res.json({ trips });
};

const getTrip = async (req, res) => {
  const trip = await Trip.findByIdAndUser(req.params.id, req.user._id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }
  res.json({ trip });
};

const createTrip = async (req, res) => {
  const { destination, numberOfDays, budget, interests, title, startDate } = req.body;

  if (!destination || !numberOfDays || !budget || !interests?.length) {
    return res.status(400).json({ error: 'destination, numberOfDays, budget, and interests are required' });
  }

  const trip = await Trip.create({
    user: req.user._id,
    destination,
    numberOfDays,
    budget,
    interests,
    title: title || `Trip to ${destination}`,
    startDate: startDate || null,
    status: 'draft',
  });

  res.status(201).json({ trip });
};

const updateTrip = async (req, res) => {
  const trip = await Trip.findByIdAndUser(req.params.id, req.user._id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  const allowedFields = ['title', 'destination', 'numberOfDays', 'budget', 'interests', 'startDate', 'itinerary'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      trip[field] = req.body[field];
    }
  });

  if (req.body.itinerary) {
    trip.status = 'modified';
  }

  await trip.save();
  res.json({ trip });
};

const deleteTrip = async (req, res) => {
  const trip = await Trip.findByIdAndUser(req.params.id, req.user._id);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  await trip.deleteOne();
  res.json({ message: 'Trip deleted successfully' });
};

const updateActivity = async (req, res) => {
  const { dayIndex, activityIndex } = req.params;
  const trip = await Trip.findByIdAndUser(req.params.id, req.user._id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const day = trip.itinerary[parseInt(dayIndex)];
  if (!day) return res.status(404).json({ error: 'Day not found' });

  if (req.method === 'DELETE') {
    day.activities.splice(parseInt(activityIndex), 1);
  } else if (req.method === 'PUT') {
    day.activities[parseInt(activityIndex)] = {
      ...day.activities[parseInt(activityIndex)].toObject(),
      ...req.body,
    };
  }

  trip.status = 'modified';
  await trip.save();
  res.json({ trip });
};

const addActivity = async (req, res) => {
  const { dayIndex } = req.params;
  const trip = await Trip.findByIdAndUser(req.params.id, req.user._id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  const day = trip.itinerary[parseInt(dayIndex)];
  if (!day) return res.status(404).json({ error: 'Day not found' });

  if (!req.body.title) {
    return res.status(400).json({ error: 'Activity title is required' });
  }

  day.activities.push(req.body);
  trip.status = 'modified';
  await trip.save();
  res.json({ trip });
};

module.exports = { getTrips, getTrip, createTrip, updateTrip, deleteTrip, updateActivity, addActivity };

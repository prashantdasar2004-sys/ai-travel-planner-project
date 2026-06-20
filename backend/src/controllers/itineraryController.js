const Trip = require('../models/Trip');
const { generateFullItinerary, regenerateDay } = require('../services/aiService');

const generate = async (req, res) => {
  const trip = await Trip.findByIdAndUser(req.params.id, req.user._id);

  if (!trip) {
    return res.status(404).json({
      error: 'Trip not found',
    });
  }

  const result = await generateFullItinerary({
    destination: trip.destination,
    numberOfDays: trip.numberOfDays,
    budget: trip.budget,
    interests: trip.interests,
  });

  console.log('AI Result:', result);

  trip.itinerary = result.itinerary || [];
  trip.hotels = result.hotels || [];
  trip.packingList = result.packingList || [];
  trip.budgetBreakdown = result.budgetEstimate || {};
  trip.status = 'generated';

  await trip.save();

  res.json({
    success: true,
    trip,
  });
};

const regenerateDayHandler = async (req, res) => {
  const { dayNumber, instruction } = req.body;

  if (!dayNumber || dayNumber < 1) {
    return res.status(400).json({
      error: 'Valid dayNumber is required',
    });
  }

  const trip = await Trip.findByIdAndUser(
    req.params.id,
    req.user._id
  );

  if (!trip) {
    return res.status(404).json({
      error: 'Trip not found',
    });
  }

  if (dayNumber > trip.numberOfDays) {
    return res.status(400).json({
      error: `Trip only has ${trip.numberOfDays} days`,
    });
  }

  const regeneratedDay = {
    day: dayNumber,
    title: `Updated Day ${dayNumber}`,
    activities: [
      instruction || 'New activity generated',
    ],
  };

  const dayIdx = trip.itinerary.findIndex(
    (d) => d.day === dayNumber
  );

  if (dayIdx !== -1) {
    trip.itinerary[dayIdx] = regeneratedDay;
  } else {
    trip.itinerary.push(regeneratedDay);
  }

  trip.status = 'modified';

  await trip.save();

  res.json({
    day: regeneratedDay,
    trip,
  });
};

module.exports = {
  generate,
  regenerateDayHandler,
};
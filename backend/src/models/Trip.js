const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  time: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  location: { type: String, default: '' },
  estimatedCost: { type: String, default: '' },
  type: {
    type: String,
    enum: ['food', 'culture', 'adventure', 'shopping', 'nature', 'nightlife', 'transport', 'other'],
    default: 'other',
  },
});

const daySchema = new mongoose.Schema({
  dayNumber: { type: Number, required: true },
  title: { type: String, default: '' },
  theme: { type: String, default: '' },
  activities: [activitySchema],
  notes: { type: String, default: '' },
});

const budgetBreakdownSchema = new mongoose.Schema({
  flights: { type: String, default: '' },
  accommodation: { type: String, default: '' },
  food: { type: String, default: '' },
  activities: { type: String, default: '' },
  transport: { type: String, default: '' },
  miscellaneous: { type: String, default: '' },
  total: { type: String, default: '' },
  currency: { type: String, default: 'USD' },
  notes: { type: String, default: '' },
});

const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['budget', 'mid-range', 'luxury'],
    default: 'mid-range',
  },
  priceRange: { type: String, default: '' },
  rating: { type: Number, min: 0, max: 5, default: 0 },
  highlights: [String],
  location: { type: String, default: '' },
  bookingTip: { type: String, default: '' },
});

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    numberOfDays: {
      type: Number,
      required: true,
      min: 1,
      max: 30,
    },
    budget: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
    },
    interests: {
      type: [String],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one interest is required',
      },
    },
    startDate: { type: Date, default: null },
    itinerary: [daySchema],
    budgetBreakdown: budgetBreakdownSchema,
    hotels: [hotelSchema],
    status: {
      type: String,
      enum: ['draft', 'generated', 'modified'],
      default: 'draft',
    },
    // Creative feature: AI travel persona / trip vibe
    tripVibe: {
      type: String,
      default: '',
    },
    packingList: {
      type: [String],
      default: [],
    },
    localTips: {
      type: [String],
      default: [],
    },
    weatherInfo: {
      type: String,
      default: '',
    },
    generationMeta: {
      model: { type: String, default: '' },
      generatedAt: { type: Date, default: null },
      promptTokens: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

// Ensure users can only access their own trips (defense in depth)
tripSchema.statics.findByIdAndUser = function (tripId, userId) {
  return this.findOne({ _id: tripId, user: userId });
};

module.exports = mongoose.model('Trip', tripSchema);

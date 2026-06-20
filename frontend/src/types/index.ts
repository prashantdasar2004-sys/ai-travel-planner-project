export interface Activity {
  _id?: string;
  time: string;
  title: string;
  description: string;
  location: string;
  estimatedCost: string;
  type: 'food' | 'culture' | 'adventure' | 'shopping' | 'nature' | 'nightlife' | 'transport' | 'other';
}

export interface Day {
  _id?: string;
  dayNumber: number;
  title: string;
  theme: string;
  activities: Activity[];
  notes: string;
}

export interface BudgetBreakdown {
  flights: string;
  accommodation: string;
  food: string;
  activities: string;
  transport: string;
  miscellaneous: string;
  total: string;
  currency: string;
  notes: string;
}

export interface Hotel {
  _id?: string;
  name: string;
  category: 'budget' | 'mid-range' | 'luxury';
  priceRange: string;
  rating: number;
  highlights: string[];
  location: string;
  bookingTip: string;
}

export interface Trip {
  _id: string;
  title: string;
  destination: string;
  numberOfDays: number;
  budget: 'low' | 'medium' | 'high';
  interests: string[];
  startDate?: string;
  itinerary: Day[];
  budgetBreakdown?: BudgetBreakdown;
  hotels?: Hotel[];
  status: 'draft' | 'generated' | 'modified';
  tripVibe?: string;
  packingList?: string[];
  localTips?: string[];
  weatherInfo?: string;
  createdAt: string;
  updatedAt: string;
}

export const INTERESTS = [
  { value: 'food', label: '🍜 Food & Dining' },
  { value: 'culture', label: '🏛️ Culture & History' },
  { value: 'adventure', label: '🧗 Adventure' },
  { value: 'shopping', label: '🛍️ Shopping' },
  { value: 'nature', label: '🌿 Nature' },
  { value: 'nightlife', label: '🎵 Nightlife' },
  { value: 'art', label: '🎨 Art & Museums' },
  { value: 'wellness', label: '🧘 Wellness & Spa' },
  { value: 'photography', label: '📸 Photography' },
  { value: 'sports', label: '⚽ Sports' },
];

export const BUDGET_OPTIONS = [
  { value: 'low', label: 'Budget', description: 'Hostels, street food, free attractions', icon: '💰' },
  { value: 'medium', label: 'Mid-Range', description: '3-star hotels, local restaurants', icon: '💳' },
  { value: 'high', label: 'Luxury', description: '5-star hotels, fine dining, exclusive experiences', icon: '💎' },
];

export const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  food: 'bg-orange-100 text-orange-700',
  culture: 'bg-purple-100 text-purple-700',
  adventure: 'bg-green-100 text-green-700',
  shopping: 'bg-pink-100 text-pink-700',
  nature: 'bg-emerald-100 text-emerald-700',
  nightlife: 'bg-indigo-100 text-indigo-700',
  transport: 'bg-gray-100 text-gray-700',
  other: 'bg-blue-100 text-blue-700',
};

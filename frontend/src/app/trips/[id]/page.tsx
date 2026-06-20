'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/authStore';
import { tripsApi, itineraryApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { Trip, Day, ACTIVITY_TYPE_COLORS } from '@/types';
import {
  MapPin, ChevronLeft, Sparkles, Loader2, Plus, Trash2, RefreshCw,
  DollarSign, Hotel as HotelIcon, Star, Package, Lightbulb, Cloud,
  Clock, ChevronDown, ChevronUp, Edit2, Check, X
} from 'lucide-react';
import axios from 'axios';

export default function TripDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const searchParams = useSearchParams();
  const autoGenerate = searchParams.get('generate') === 'true';

  const { isAuthenticated, initialize } = useAuthStore();
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([0]));
  const [activeTab, setActiveTab] = useState<'itinerary' | 'budget' | 'hotels' | 'extras'>('itinerary');
  const [editingActivity, setEditingActivity] = useState<{ dayIdx: number; actIdx: number } | null>(null);
  const [newActivityDay, setNewActivityDay] = useState<number | null>(null);
  const [newActivityTitle, setNewActivityTitle] = useState('');
  const [regenerateInstruction, setRegenerateInstruction] = useState('');
  const [regenerateDayNum, setRegenerateDayNum] = useState<number | null>(null);

  useEffect(() => { initialize(); }, [initialize]);
  useEffect(() => {
    if (!isAuthenticated) { router.replace('/login'); return; }
    fetchTrip();
  }, [isAuthenticated]);

  const fetchTrip = async () => {
    try {
      const { data } = await tripsApi.getOne(id);
      setTrip(data.trip);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        toast.error('Trip not found');
        router.push('/dashboard');
      } else {
        toast.error('Failed to load trip');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    try {
      const { data } = await itineraryApi.generate(id);
      setTrip(data.trip);
      setExpandedDays(new Set([0]));
      toast.success('Itinerary generated!');
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.error || 'Generation failed');
      else toast.error('Generation failed');
    } finally {
      setGenerating(false);
    }
  }, [id]);

  useEffect(() => {
    if (autoGenerate && trip && trip.status === 'draft' && !generating) {
      handleGenerate();
    }
  }, [autoGenerate, trip?.status]);

  const handleRegenerateDay = async (dayNumber: number) => {
    setRegeneratingDay(dayNumber);
    try {
      const { data } = await itineraryApi.regenerateDay(id, dayNumber, regenerateInstruction);
      setTrip(data.trip);
      setRegenerateDayNum(null);
      setRegenerateInstruction('');
      toast.success(`Day ${dayNumber} regenerated!`);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.error || 'Failed to regenerate');
    } finally {
      setRegeneratingDay(null);
    }
  };

  const handleDeleteActivity = async (dayIdx: number, actIdx: number) => {
    if (!trip) return;
    try {
      const { data } = await tripsApi.deleteActivity(id, dayIdx, actIdx);
      setTrip(data.trip);
      toast.success('Activity removed');
    } catch {
      toast.error('Failed to remove activity');
    }
  };

  const handleAddActivity = async (dayIdx: number) => {
    if (!newActivityTitle.trim()) return;
    try {
      const { data } = await tripsApi.addActivity(id, dayIdx, {
        title: newActivityTitle.trim(),
        type: 'other',
        description: '',
        location: '',
        estimatedCost: '',
        time: '',
      });
      setTrip(data.trip);
      setNewActivityDay(null);
      setNewActivityTitle('');
      toast.success('Activity added');
    } catch {
      toast.error('Failed to add activity');
    }
  };

  const toggleDay = (idx: number) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-50">
        <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
      </div>
    );
  }

  if (!trip) return null;

  const tabs = [
    { id: 'itinerary', label: 'Itinerary', show: true },
    { id: 'budget', label: 'Budget', show: !!trip.budgetBreakdown?.total },
    { id: 'hotels', label: 'Hotels', show: (trip.hotels?.length || 0) > 0 },
    { id: 'extras', label: 'Extras', show: (trip.packingList?.length || 0) > 0 },
  ].filter((t) => t.show);

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Header */}
      <header className="border-b border-surface-200 bg-white sticky top-0 z-10">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-6 py-4">
          <Link href="/dashboard" className="text-surface-500 hover:text-surface-900 transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-surface-900 truncate">{trip.title}</h1>
            <div className="flex items-center gap-1.5 text-xs text-surface-500">
              <MapPin className="h-3 w-3" />
              <span>{trip.destination}</span>
              <span>·</span>
              <span>{trip.numberOfDays} days</span>
              <span>·</span>
              <span className="capitalize">{trip.budget} budget</span>
            </div>
          </div>
          {trip.status === 'draft' ? (
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="btn-primary gap-2 py-2"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? 'Generating...' : 'Generate'}
            </button>
          ) : (
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="btn-secondary gap-2 py-2 text-xs"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              {generating ? 'Regenerating...' : 'Regenerate all'}
            </button>
          )}
        </div>
      </header>

      {/* Generating overlay */}
      {generating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="card text-center p-10 max-w-sm w-full mx-4">
            <div className="relative mb-6">
              <Sparkles className="h-10 w-10 text-brand-500 mx-auto animate-pulse" />
            </div>
            <h3 className="font-semibold text-surface-900 mb-2">Building your itinerary</h3>
            <p className="text-sm text-surface-500 mb-1">Claude AI is crafting a personalized plan for {trip.destination}</p>
            <p className="text-xs text-surface-400">This usually takes 10–20 seconds…</p>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-5xl px-6 py-6">
        {/* Trip vibe */}
        {trip.tripVibe && (
          <div className="mb-6 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-500 p-5 text-white">
            <p className="text-xs font-medium opacity-75 mb-1 uppercase tracking-wider">Trip vibe</p>
            <p className="text-lg font-medium">&ldquo;{trip.tripVibe}&rdquo;</p>
            {trip.weatherInfo && <p className="text-sm opacity-75 mt-2">{trip.weatherInfo}</p>}
          </div>
        )}

        {/* Draft state */}
        {trip.status === 'draft' && !generating && (
          <div className="card text-center py-12 border-dashed">
            <Sparkles className="h-10 w-10 text-brand-400 mx-auto mb-4" />
            <h3 className="font-semibold text-surface-800 mb-2">Ready to generate your itinerary</h3>
            <p className="text-sm text-surface-500 mb-6">
              Click &ldquo;Generate&rdquo; above and Claude AI will craft a complete day-by-day plan for your trip to {trip.destination}.
            </p>
            <button onClick={handleGenerate} className="btn-primary gap-2 px-8">
              <Sparkles className="h-4 w-4" />
              Generate itinerary now
            </button>
          </div>
        )}

        {/* Generated content */}
        {trip.status !== 'draft' && (
          <>
            {/* Tabs */}
            <div className="flex gap-1 mb-6 bg-surface-100 rounded-xl p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-surface-900 shadow-sm'
                      : 'text-surface-500 hover:text-surface-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Itinerary tab */}
            {activeTab === 'itinerary' && (
              <div className="space-y-3">
                {trip.itinerary.map((day: Day, dayIdx: number) => (
                  <div key={day.dayNumber} className="card overflow-hidden">
                    {/* Day header */}
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => toggleDay(dayIdx)}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-brand-600 bg-brand-50 rounded-full px-2 py-0.5">
                            Day {day.dayNumber}
                          </span>
                          <h3 className="font-semibold text-surface-900">{day.title}</h3>
                        </div>
                        {day.theme && <p className="text-xs text-surface-400 mt-0.5">{day.theme}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setRegenerateDayNum(regenerateDayNum === day.dayNumber ? null : day.dayNumber);
                          }}
                          className="p-1.5 rounded-lg text-surface-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                          title="Regenerate this day"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </button>
                        {expandedDays.has(dayIdx) ? <ChevronUp className="h-4 w-4 text-surface-400" /> : <ChevronDown className="h-4 w-4 text-surface-400" />}
                      </div>
                    </div>

                    {/* Regenerate controls */}
                    {regenerateDayNum === day.dayNumber && (
                      <div className="mt-3 pt-3 border-t border-surface-100" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={regenerateInstruction}
                            onChange={(e) => setRegenerateInstruction(e.target.value)}
                            placeholder='e.g. "More outdoor activities" or leave blank'
                            className="input flex-1 py-2 text-sm"
                          />
                          <button
                            onClick={() => handleRegenerateDay(day.dayNumber)}
                            disabled={regeneratingDay === day.dayNumber}
                            className="btn-primary py-2 px-3 gap-1 text-xs"
                          >
                            {regeneratingDay === day.dayNumber ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3.5 w-3.5" />
                            )}
                            Go
                          </button>
                          <button
                            onClick={() => setRegenerateDayNum(null)}
                            className="btn-secondary py-2 px-3"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Activities */}
                    {expandedDays.has(dayIdx) && (
                      <div className="mt-4 space-y-2">
                        {day.activities.map((activity, actIdx) => (
                          <div key={actIdx} className="flex items-start gap-3 rounded-xl bg-surface-50 p-3 group">
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                {activity.time && (
                                  <span className="flex items-center gap-0.5 text-xs text-surface-400">
                                    <Clock className="h-3 w-3" />
                                    {activity.time}
                                  </span>
                                )}
                                <span className={`badge ${ACTIVITY_TYPE_COLORS[activity.type] || ACTIVITY_TYPE_COLORS.other}`}>
                                  {activity.type}
                                </span>
                                {activity.estimatedCost && (
                                  <span className="text-xs text-surface-400">{activity.estimatedCost}</span>
                                )}
                              </div>
                              <p className="font-medium text-surface-900 text-sm">{activity.title}</p>
                              {activity.description && (
                                <p className="text-xs text-surface-500 mt-0.5 leading-relaxed">{activity.description}</p>
                              )}
                              {activity.location && (
                                <p className="text-xs text-surface-400 mt-1 flex items-center gap-1">
                                  <MapPin className="h-3 w-3 flex-shrink-0" />
                                  {activity.location}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => handleDeleteActivity(dayIdx, actIdx)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-surface-300 hover:text-red-500 hover:bg-red-50 transition-all flex-shrink-0"
                              aria-label="Remove activity"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}

                        {/* Add activity */}
                        {newActivityDay === dayIdx ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={newActivityTitle}
                              onChange={(e) => setNewActivityTitle(e.target.value)}
                              placeholder="Activity name"
                              className="input flex-1 py-2 text-sm"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddActivity(dayIdx);
                                if (e.key === 'Escape') { setNewActivityDay(null); setNewActivityTitle(''); }
                              }}
                            />
                            <button onClick={() => handleAddActivity(dayIdx)} className="btn-primary py-2 px-3">
                              <Check className="h-4 w-4" />
                            </button>
                            <button onClick={() => { setNewActivityDay(null); setNewActivityTitle(''); }} className="btn-secondary py-2 px-3">
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setNewActivityDay(dayIdx)}
                            className="flex items-center gap-2 text-xs text-surface-400 hover:text-brand-600 transition-colors py-1"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add activity
                          </button>
                        )}

                        {day.notes && (
                          <p className="text-xs text-surface-400 italic border-t border-surface-100 pt-2">
                            💡 {day.notes}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Budget tab */}
            {activeTab === 'budget' && trip.budgetBreakdown && (
              <div className="card">
                <div className="flex items-center gap-2 mb-5">
                  <DollarSign className="h-5 w-5 text-accent-500" />
                  <h2 className="font-semibold text-surface-900">Estimated Budget</h2>
                </div>
                <div className="space-y-3">
                  {([
                    ['✈️ Flights', trip.budgetBreakdown.flights],
                    ['🏨 Accommodation', trip.budgetBreakdown.accommodation],
                    ['🍽️ Food & Dining', trip.budgetBreakdown.food],
                    ['🎭 Activities', trip.budgetBreakdown.activities],
                    ['🚌 Local Transport', trip.budgetBreakdown.transport],
                    ['🛍️ Miscellaneous', trip.budgetBreakdown.miscellaneous],
                  ] as [string, string][]).filter(([, v]) => v).map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between py-2 border-b border-surface-100 last:border-0">
                      <span className="text-sm text-surface-600">{label}</span>
                      <span className="text-sm font-medium text-surface-900">{value}</span>
                    </div>
                  ))}
                  {trip.budgetBreakdown.total && (
                    <div className="flex items-center justify-between pt-3 mt-3 border-t-2 border-surface-200">
                      <span className="font-bold text-surface-900">Total Estimate</span>
                      <span className="font-bold text-brand-600 text-lg">{trip.budgetBreakdown.total}</span>
                    </div>
                  )}
                </div>
                {trip.budgetBreakdown.notes && (
                  <p className="mt-4 text-xs text-surface-500 bg-surface-50 rounded-xl p-3 leading-relaxed">
                    💡 {trip.budgetBreakdown.notes}
                  </p>
                )}
              </div>
            )}

            {/* Hotels tab */}
            {activeTab === 'hotels' && trip.hotels && (
              <div className="space-y-4">
                {trip.hotels.map((hotel, idx) => (
                  <div key={idx} className="card">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <HotelIcon className="h-4 w-4 text-surface-400" />
                          <h3 className="font-semibold text-surface-900">{hotel.name}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`badge ${
                            hotel.category === 'budget' ? 'bg-green-100 text-green-700' :
                            hotel.category === 'luxury' ? 'bg-purple-100 text-purple-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {hotel.category}
                          </span>
                          {hotel.priceRange && (
                            <span className="text-sm text-surface-500">{hotel.priceRange}</span>
                          )}
                        </div>
                      </div>
                      {hotel.rating > 0 && (
                        <div className="flex items-center gap-1 text-sm text-surface-600">
                          <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                          <span className="font-medium">{hotel.rating}</span>
                        </div>
                      )}
                    </div>
                    {hotel.location && (
                      <p className="text-xs text-surface-400 flex items-center gap-1 mb-3">
                        <MapPin className="h-3 w-3" />
                        {hotel.location}
                      </p>
                    )}
                    {hotel.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {hotel.highlights.map((h, i) => (
                          <span key={i} className="badge bg-surface-100 text-surface-600">{h}</span>
                        ))}
                      </div>
                    )}
                    {hotel.bookingTip && (
                      <p className="text-xs text-surface-400 italic">💡 {hotel.bookingTip}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Extras tab */}
            {activeTab === 'extras' && (
              <div className="space-y-4">
                {trip.packingList && trip.packingList.length > 0 && (
                  <div className="card">
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="h-5 w-5 text-accent-500" />
                      <h2 className="font-semibold text-surface-900">Packing List</h2>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {trip.packingList.map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-surface-700">
                          <div className="h-1.5 w-1.5 rounded-full bg-brand-400 flex-shrink-0" />
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {trip.localTips && trip.localTips.length > 0 && (
                  <div className="card">
                    <div className="flex items-center gap-2 mb-4">
                      <Lightbulb className="h-5 w-5 text-yellow-500" />
                      <h2 className="font-semibold text-surface-900">Local Tips</h2>
                    </div>
                    <div className="space-y-2">
                      {trip.localTips.map((tip, i) => (
                        <div key={i} className="flex items-start gap-2 text-sm text-surface-700">
                          <span className="text-yellow-500 mt-0.5 flex-shrink-0">•</span>
                          {tip}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/authStore';
import { tripsApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { INTERESTS, BUDGET_OPTIONS } from '@/types';
import { MapPin, ChevronLeft, Loader2, Plus } from 'lucide-react';
import axios from 'axios';

export default function NewTripPage() {
  const { isAuthenticated, initialize } = useAuthStore();
  const router = useRouter();

  const [destination, setDestination] = useState('');
  const [days, setDays] = useState(5);
  const [budget, setBudget] = useState('medium');
  const [interests, setInterests] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { initialize(); }, [initialize]);
  useEffect(() => {
    if (!isAuthenticated) router.replace('/login');
  }, [isAuthenticated]);

  const toggleInterest = (val: string) => {
    setInterests((prev) =>
      prev.includes(val) ? prev.filter((i) => i !== val) : [...prev, val]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) { toast.error('Destination is required'); return; }
    if (interests.length === 0) { toast.error('Select at least one interest'); return; }

    setLoading(true);
    try {
      const { data } = await tripsApi.create({
        destination: destination.trim(),
        numberOfDays: days,
        budget,
        interests,
        title: title.trim() || `Trip to ${destination.trim()}`,
      });
      toast.success('Trip created! Generating your itinerary...');
      router.push(`/trips/${data.trip._id}?generate=true`);
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.error || 'Failed to create trip');
      else toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <header className="border-b border-surface-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-6 py-4">
          <Link href="/dashboard" className="text-surface-500 hover:text-surface-900 transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-600" />
            <span className="font-bold text-surface-900">Wandr</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-surface-900">Plan a new trip</h1>
          <p className="mt-1.5 text-surface-500 text-sm">Fill in the details and AI will generate a complete itinerary for you.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Destination */}
          <div className="card">
            <h2 className="font-semibold text-surface-900 mb-4">Where are you going?</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Destination *</label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Tokyo, Japan"
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="label">Trip title (optional)</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My Tokyo Adventure"
                  className="input"
                />
              </div>
              <div>
                <label className="label">Number of days: <span className="text-brand-600 font-semibold">{days}</span></label>
                <input
                  type="range"
                  min={1}
                  max={14}
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value))}
                  className="w-full accent-brand-600 mt-2"
                />
                <div className="flex justify-between text-xs text-surface-400 mt-1">
                  <span>1 day</span>
                  <span>14 days</span>
                </div>
              </div>
            </div>
          </div>

          {/* Budget */}
          <div className="card">
            <h2 className="font-semibold text-surface-900 mb-4">What&apos;s your budget style?</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {BUDGET_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setBudget(opt.value)}
                  className={`rounded-xl border-2 p-4 text-left transition-all ${
                    budget === opt.value
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-surface-200 bg-white hover:border-surface-300'
                  }`}
                >
                  <div className="text-xl mb-1">{opt.icon}</div>
                  <div className="font-semibold text-surface-900 text-sm">{opt.label}</div>
                  <div className="text-xs text-surface-500 mt-0.5">{opt.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Interests */}
          <div className="card">
            <h2 className="font-semibold text-surface-900 mb-1">What are your interests? *</h2>
            <p className="text-xs text-surface-400 mb-4">Select all that apply — the AI tailors activities to your preferences.</p>
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <button
                  key={i.value}
                  type="button"
                  onClick={() => toggleInterest(i.value)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                    interests.includes(i.value)
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-surface-200 bg-white text-surface-700 hover:border-surface-300'
                  }`}
                >
                  {i.label}
                </button>
              ))}
            </div>
            {interests.length > 0 && (
              <p className="text-xs text-brand-600 mt-3">{interests.length} interest{interests.length !== 1 ? 's' : ''} selected</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 text-base gap-2"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
            {loading ? 'Creating trip...' : 'Create trip & generate itinerary'}
          </button>
        </form>
      </main>
    </div>
  );
}

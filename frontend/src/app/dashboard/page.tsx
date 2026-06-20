'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/authStore';
import { tripsApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { Trip } from '@/types';
import { MapPin, Plus, LogOut, Trash2, Eye, Loader2, Calendar, Layers, TrendingUp } from 'lucide-react';
import axios from 'axios';

const BUDGET_BADGE: Record<string, string> = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-purple-100 text-purple-700',
};

const STATUS_BADGE: Record<string, string> = {
  draft: 'bg-surface-100 text-surface-600',
  generated: 'bg-brand-100 text-brand-700',
  modified: 'bg-accent-100 text-accent-700',
};

export default function DashboardPage() {
  const { user, isAuthenticated, logout, initialize } = useAuthStore();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    fetchTrips();
  }, [isAuthenticated]);

  const fetchTrips = async () => {
    try {
      const { data } = await tripsApi.getAll();
      setTrips(data.trips);
    } catch {
      toast.error('Failed to load trips');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this trip? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await tripsApi.delete(id);
      setTrips((prev) => prev.filter((t) => t._id !== id));
      toast.success('Trip deleted');
    } catch (err) {
      if (axios.isAxiosError(err)) toast.error(err.response?.data?.error || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const stats = {
    total: trips.length,
    generated: trips.filter((t) => t.status !== 'draft').length,
    destinations: new Set(trips.map((t) => t.destination)).size,
  };

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Header */}
      <header className="border-b border-surface-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-600" />
            <span className="font-bold text-surface-900">Wandr</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-surface-500 hidden sm:block">
              Hi, <span className="font-medium text-surface-800">{user?.name}</span>
            </span>
            <button onClick={handleLogout} className="btn-secondary py-2 px-3 text-xs gap-1.5">
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: Layers, label: 'Total trips', value: stats.total },
            { icon: TrendingUp, label: 'With itineraries', value: stats.generated },
            { icon: MapPin, label: 'Destinations', value: stats.destinations },
          ].map((s) => (
            <div key={s.label} className="card py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-brand-50 p-2">
                  <s.icon className="h-4 w-4 text-brand-600" />
                </div>
                <div>
                  <p className="text-xs text-surface-500">{s.label}</p>
                  <p className="text-xl font-bold text-surface-900">{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trips header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-surface-900">Your Trips</h1>
          <Link href="/trips/new" className="btn-primary gap-2 py-2.5">
            <Plus className="h-4 w-4" />
            New trip
          </Link>
        </div>

        {/* Trips list */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
          </div>
        ) : trips.length === 0 ? (
          <div className="card text-center py-16">
            <MapPin className="h-10 w-10 text-surface-300 mx-auto mb-4" />
            <h3 className="font-semibold text-surface-700 mb-2">No trips yet</h3>
            <p className="text-sm text-surface-400 mb-6">Create your first AI-powered trip plan in seconds.</p>
            <Link href="/trips/new" className="btn-primary gap-2">
              <Plus className="h-4 w-4" />
              Plan your first trip
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <div key={trip._id} className="card hover:shadow-md transition-shadow group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-surface-900 truncate">{trip.title}</h3>
                    <div className="flex items-center gap-1 mt-0.5 text-sm text-surface-500">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">{trip.destination}</span>
                    </div>
                  </div>
                </div>

                {trip.tripVibe && (
                  <p className="text-xs text-surface-400 italic mb-3 line-clamp-2">&ldquo;{trip.tripVibe}&rdquo;</p>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`badge ${BUDGET_BADGE[trip.budget]}`}>
                    {trip.budget} budget
                  </span>
                  <span className={`badge ${STATUS_BADGE[trip.status]}`}>
                    {trip.status}
                  </span>
                  <span className="badge bg-surface-100 text-surface-600 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {trip.numberOfDays}d
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/trips/${trip._id}`} className="btn-primary flex-1 py-2 text-xs gap-1.5">
                    <Eye className="h-3.5 w-3.5" />
                    View trip
                  </Link>
                  <button
                    onClick={() => handleDelete(trip._id)}
                    disabled={deletingId === trip._id}
                    className="btn-secondary py-2 px-3 text-red-500 hover:bg-red-50 hover:border-red-200"
                    aria-label="Delete trip"
                  >
                    {deletingId === trip._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

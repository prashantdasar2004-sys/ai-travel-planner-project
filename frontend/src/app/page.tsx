'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useAuthStore } from '@/lib/authStore';
import { useRouter } from 'next/navigation';
import { MapPin, Sparkles, DollarSign, Hotel, Edit3, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Itineraries',
    description: 'Claude generates personalized day-by-day plans tailored to your interests, budget, and travel style.',
    color: 'text-brand-600 bg-brand-50',
  },
  {
    icon: DollarSign,
    title: 'Smart Budget Estimates',
    description: 'Get detailed cost breakdowns for flights, accommodation, food, and activities before you book.',
    color: 'text-accent-600 bg-accent-50',
  },
  {
    icon: Hotel,
    title: 'Hotel Recommendations',
    description: 'Curated hotel suggestions across budget, mid-range, and luxury tiers for every destination.',
    color: 'text-purple-600 bg-purple-50',
  },
  {
    icon: Edit3,
    title: 'Fully Editable',
    description: 'Add, remove, or regenerate any day or activity. Your trip, your way — AI is just the starting point.',
    color: 'text-emerald-600 bg-emerald-50',
  },
];

export default function HomePage() {
  const { isAuthenticated, initialize } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-surface-100 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-600" />
            <span className="text-lg font-bold text-surface-900">Wandr</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-surface-600 hover:text-surface-900 transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="btn-primary text-xs px-4 py-2">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 pt-20 text-center">
        {/* Background gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-accent-50" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(14,165,233,0.07),transparent_70%)]" />

        <div className="relative z-10 max-w-4xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Claude AI
          </div>

          <h1 className="mb-6 text-5xl font-bold tracking-tight text-surface-900 sm:text-6xl lg:text-7xl">
            Plan your dream trip
            <span className="block text-brand-600">in 30 seconds</span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-surface-500 leading-relaxed">
            Tell us where you want to go, for how long, and what you love — 
            our AI builds a complete itinerary with budget estimates and hotel recommendations instantly.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link href="/register" className="btn-primary gap-2 px-8 py-3 text-base">
              Start planning for free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="btn-secondary px-8 py-3 text-base">
              I already have an account
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="relative z-10 mt-20 grid grid-cols-3 gap-8 border-t border-surface-100 pt-12">
          {[
            { value: '30s', label: 'Itinerary generated' },
            { value: '190+', label: 'Destinations covered' },
            { value: '100%', label: 'Customizable' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold text-surface-900">{stat.value}</div>
              <div className="text-sm text-surface-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold text-surface-900 sm:text-4xl">Everything you need to travel smarter</h2>
            <p className="mt-4 text-surface-500">No more hours of research. Just tell the AI what you want.</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card hover:shadow-md transition-shadow">
                <div className={`mb-4 inline-flex rounded-xl p-2.5 ${f.color}`}>
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 font-semibold text-surface-900">{f.title}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="card border-brand-200 bg-gradient-to-br from-brand-50 to-brand-100">
            <h2 className="text-2xl font-bold text-surface-900 mb-3">Ready to explore the world?</h2>
            <p className="text-surface-600 mb-6">Create your free account and start planning in under a minute.</p>
            <Link href="/register" className="btn-primary px-8 py-3 text-base">
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-100 py-8 px-6 text-center text-sm text-surface-400">
        <div className="flex items-center justify-center gap-2 mb-2">
          <MapPin className="h-4 w-4 text-brand-600" />
          <span className="font-semibold text-surface-700">Wandr</span>
        </div>
        <p>AI Travel Planner · Built with Next.js + Claude AI</p>
      </footer>
    </div>
  );
}

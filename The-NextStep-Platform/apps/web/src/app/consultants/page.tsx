'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Search, Star, Clock3, BadgeCheck, ArrowRight } from 'lucide-react';
import { Card, Button, Input, Badge, Spinner } from '@/components/ui';
import { useConsultants } from '@/hooks/useAppointments';

export default function ConsultantsPage() {
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const { data, isLoading } = useConsultants({
    search: search.trim() || undefined,
    specialization: specialization.trim() || undefined,
    available: availableOnly,
  });

  const specializations = Array.from(
    new Set((data || []).flatMap((consultant) => consultant.specializations || []))
  ).slice(0, 12);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 p-8 text-white shadow-xl dark:border-slate-700">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.35),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.25),transparent_30%)]" />
        <div className="relative max-w-3xl space-y-4">
          <Badge className="bg-white/10 text-white">Career Guidance</Badge>
          <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
            Find the right consultant and book a slot that fits your schedule.
          </h1>
          <p className="max-w-2xl text-sm text-slate-300 md:text-base">
            Browse consultants by specialty, review their availability, and secure a session for
            career guidance, CV review, or interview preparation.
          </p>
        </div>
      </section>

      <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700">
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr_auto]">
          <Input
            label="Search consultants"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, bio, specialization"
            icon={<Search className="h-4 w-4" />}
          />
          <Input
            label="Specialization"
            value={specialization}
            onChange={(event) => setSpecialization(event.target.value)}
            placeholder="e.g. interview prep"
          />
          <div className="flex items-end">
            <Button
              variant={availableOnly ? 'success' : 'outline'}
              onClick={() => setAvailableOnly((value) => !value)}
              className="min-w-40"
            >
              {availableOnly ? 'Showing available only' : 'Including unavailable'}
            </Button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {specializations.map((item) => (
            <button
              key={item}
              type="button"
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40"
              onClick={() => setSpecialization(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {(data || []).map((consultant) => (
            <Card
              key={consultant.id}
              className="group border-slate-200/80 bg-white/90 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200">
                  <span className="text-lg font-semibold">
                    {consultant.first_name.charAt(0)}
                    {consultant.last_name.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {consultant.first_name} {consultant.last_name}
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {consultant.years_experience ?? 0} years experience
                      </p>
                    </div>
                    <Badge variant={consultant.is_available ? 'success' : 'gray'}>
                      {consultant.is_available ? 'Available' : 'Unavailable'}
                    </Badge>
                  </div>

                  <div className="mt-2 flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-4 w-4 fill-current text-amber-500" />
                      {Number(consultant.avg_rating || 0).toFixed(1)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-4 w-4" />
                      {consultant.hourly_rate ? `$${consultant.hourly_rate}/hr` : 'Flexible rate'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {consultant.bio || 'Consultant profile is available for career guidance bookings.'}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {(consultant.specializations || []).slice(0, 4).map((item) => (
                  <Badge key={item} variant="info">
                    {item}
                  </Badge>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
                <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <BadgeCheck className="h-4 w-4 text-emerald-500" />
                  {consultant.upcoming_appointments ?? 0} upcoming bookings
                </div>
                <Link href={`/consultants/${consultant.id}`}>
                  <Button variant="outline" size="sm" icon={<ArrowRight className="h-4 w-4" />}>
                    View profile
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Gift,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Input, Spinner } from '@/components/ui';
import { useCampaigns } from '@/hooks/useCampaigns';

export default function EventsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useCampaigns({
    search: search.trim() || undefined,
    limit: 12,
  });

  const campaigns = data?.data ?? [];
  const totalRaised = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.collected_amount || 0),
    0
  );
  const activeCampaigns = campaigns.length;

  return (
    <div className="space-y-7 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 md:space-y-10 lg:space-y-12">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
        <Link href="/">
          <Button variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            Back to Home
          </Button>
        </Link>
        <Badge variant="info" className="px-4 py-1.5 text-xs font-semibold">
          {activeCampaigns} live campaigns
        </Badge>
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 p-6 text-white shadow-xl sm:p-10 md:p-12 dark:border-slate-700">
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.35),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.25),transparent_30%)]" />
        <div className="relative max-w-3xl space-y-6">
          <Badge className="bg-white/10 text-white">Event Fund Collection</Badge>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-5xl lg:text-6xl">
            Support campaigns that help students, communities, and career programs.
          </h1>
          <p className="max-w-2xl text-base text-slate-300 md:text-lg">
            Browse active fund-raising campaigns, review item goals, and contribute with a tracked
            selection of support items.
          </p>
          <div className="grid gap-4 sm:grid-cols-3 sm:gap-5 pt-2">
            <Metric label="Active campaigns" value={activeCampaigns} />
            <Metric label="Raised so far" value={`$${totalRaised.toLocaleString()}`} />
            <Metric label="Transparency" value="Verified reports" />
          </div>
        </div>
      </section>

      <div className="space-y-5 rounded-2xl bg-white/70 p-6 md:p-8 dark:bg-slate-900/40">
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.5fr_auto]">
          <Input
            label="Search campaigns"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                setSearch(searchInput.trim());
              }
            }}
            placeholder="Search title or description"
            icon={<Search className="h-4 w-4" />}
          />
          <div className="flex items-end">
            <Button
              onClick={() => setSearch(searchInput.trim())}
              variant="outline"
              className="w-full min-w-36"
            >
              Filter
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
          <p>
            Showing{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {campaigns.length}
            </span>{' '}
            campaign{campaigns.length === 1 ? '' : 's'}
            {search ? ` for "${search}"` : ''}
          </p>
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSearchInput('');
              }}
              className="font-medium text-emerald-700 hover:underline dark:text-emerald-300"
            >
              Clear filter
            </button>
          ) : null}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : campaigns.length ? (
        <div id="campaign-list" className="grid gap-5 sm:gap-7 lg:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-700"
            >
              <div className="flex items-start justify-between gap-4 pb-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {campaign.title}
                    </h2>
                    <Badge variant={campaign.status === 'active' ? 'success' : 'gray'}>
                      {campaign.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {campaign.description}
                  </p>
                </div>
                <div className="flex-shrink-0 rounded-2xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
                  <Gift className="h-5 w-5" />
                </div>
              </div>

              <div className="flex-1 space-y-4 border-t border-slate-100 py-4 dark:border-slate-700">
                <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-300">
                  <span>${Number(campaign.collected_amount || 0).toLocaleString()} raised</span>
                  <span>Goal ${Number(campaign.target_amount || 0).toLocaleString()}</span>
                </div>
                <CampaignProgress value={campaign.completion_percent} />
                <p className="text-right text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {campaign.completion_percent}% funded
                </p>
                <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3 sm:gap-3">
                  <Stat label="Items" value={campaign.item_count} />
                  <Stat label="Contributions" value={campaign.contribution_count} />
                  <Stat label="Days left" value={campaign.days_left ?? 'Open'} />
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {campaign.cover_image_url ? '✓ Has banner' : 'No banner'}
                </div>
                <Link href={`/events/${campaign.id}`} className="w-full sm:w-auto">
                  <Button
                    size="sm"
                    className="w-full sm:w-auto font-semibold"
                    icon={<ArrowRight className="h-4 w-4" />}
                  >
                    Contribute
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white/70 p-8 md:p-12 text-center dark:bg-slate-900/40">
          <Sparkles className="mx-auto h-10 w-10 text-emerald-500" />
          <p className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            No active campaigns right now.
          </p>
          <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
            Check back soon for new event fund collection drives.
          </p>
        </div>
      )}

      <div className="rounded-2xl bg-linear-to-r from-emerald-50 to-cyan-50 p-6 md:p-8 dark:from-emerald-950/30 dark:to-cyan-950/30">
        <div className="grid gap-6 md:grid-cols-3 md:gap-7">
          <InfoCard
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Verified campaigns"
            text="Every campaign shows collected totals and contribution history."
          />
          <InfoCard
            icon={<CalendarClock className="h-5 w-5" />}
            title="Deadline aware"
            text="Track time-sensitive drives and contribute before they close."
          />
          <InfoCard
            icon={<Gift className="h-5 w-5" />}
            title="Item-linked support"
            text="Pick the items you want to support and see the running total instantly."
          />
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm sm:p-5">
      <p className="text-xs uppercase tracking-wider text-emerald-100 font-semibold">{label}</p>
      <p className="mt-2 text-lg font-bold text-white sm:text-xl">{value}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center dark:border-slate-700 dark:bg-slate-800/60">
      <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1.5 font-bold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function CampaignProgress({ value }: { value: number }) {
  return (
    <progress
      className="h-3 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full dark:[&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:bg-emerald-500 dark:[&::-webkit-progress-value]:bg-emerald-400 [&::-moz-progress-bar]:bg-emerald-500 dark:[&::-moz-progress-bar]:bg-emerald-400"
      max={100}
      value={Math.min(Math.max(value, 0), 100)}
    />
  );
}

function InfoCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-white/60 bg-white/70 p-5 dark:border-white/10 dark:bg-slate-950/40">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 flex-shrink-0 rounded-xl bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{text}</p>
        </div>
      </div>
    </div>
  );
}

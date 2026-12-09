'use client';

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Star,
  WalletCards,
  XCircle,
  Users,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { useConsultantAnalytics } from '@/hooks/useAnalytics';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function ConsultantDashboardPage() {
  const { data, isLoading } = useConsultantAnalytics();

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  const totalAppointments = data.kpis.total_appointments;
  const completionRate = totalAppointments
    ? Math.round((data.kpis.completed_appointments / totalAppointments) * 100)
    : 0;
  const cancellationRate = totalAppointments
    ? Math.round((data.kpis.cancelled_appointments / totalAppointments) * 100)
    : 0;

  const upcomingAppointments = [...data.upcoming_appointments].sort(
    (a, b) =>
      new Date(`${a.scheduled_date}T${a.start_time}`).getTime() -
      new Date(`${b.scheduled_date}T${b.start_time}`).getTime()
  );
  const nextAppointment = upcomingAppointments[0];

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-linear-to-r from-emerald-600 via-cyan-600 to-sky-700 p-4 text-white shadow-sm sm:p-6 dark:border-slate-800">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">Career Guidance Dashboard</h1>
            <p className="mt-1 max-w-2xl text-sm text-emerald-50">
              Monitor appointment quality, manage your weekly schedule, and grow your consultant
              performance.
            </p>
          </div>
          <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-2">
            <Link href="/consultant/appointments">
              <Button className="w-full bg-white text-slate-900 hover:bg-slate-100">
                Manage sessions
              </Button>
            </Link>
            <Link href="/consultant/availability">
              <Button
                variant="outline"
                className="w-full border-white/50 text-white hover:bg-white/10"
              >
                Edit availability
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          title="Average Rating"
          value={data.kpis.avg_rating.toFixed(1)}
          icon={<Star className="h-5 w-5" />}
        />
        <KpiCard
          title="Total Sessions"
          value={data.kpis.total_sessions}
          icon={<Users className="h-5 w-5" />}
        />
        <KpiCard
          title="Appointments"
          value={data.kpis.total_appointments}
          icon={<CalendarDays className="h-5 w-5" />}
        />
        <KpiCard
          title="Completed"
          value={data.kpis.completed_appointments}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <KpiCard
          title="Cancelled"
          value={data.kpis.cancelled_appointments}
          icon={<XCircle className="h-5 w-5" />}
        />
        <KpiCard
          title="Estimated Earnings"
          value={`$${data.kpis.estimated_earnings.toLocaleString()}`}
          icon={<WalletCards className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_0.65fr] xl:gap-6">
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Upcoming Appointments
            </h2>
            <Link href="/consultant/appointments">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </div>

          {nextAppointment ? (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-900/60 dark:bg-emerald-900/20">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                Next Session
              </p>
              <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
                {new Date(nextAppointment.scheduled_date).toLocaleDateString()} ·{' '}
                {nextAppointment.start_time.slice(0, 5)} - {nextAppointment.end_time.slice(0, 5)}
              </p>
            </div>
          ) : null}

          <div className="space-y-3">
            {upcomingAppointments.length ? (
              upcomingAppointments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-900 sm:text-base dark:text-white">
                      {new Date(item.scheduled_date).toLocaleDateString()} ·{' '}
                      {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
                    </p>
                    <Badge variant={item.status === 'confirmed' ? 'success' : 'warning'}>
                      {item.status.replaceAll('_', ' ')}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                    Session type: {item.type.replaceAll('_', ' ')}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming appointments.</p>
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Performance Snapshot
            </h2>
            <div className="mt-4 space-y-4">
              <ProgressRow label="Completion Rate" value={completionRate} tone="emerald" />
              <ProgressRow label="Cancellation Rate" value={cancellationRate} tone="amber" />
              <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Active Pipeline
                </p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                  {data.kpis.total_appointments - data.kpis.completed_appointments}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Sessions in pending or confirmed state.
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <Link
                href="/consultant/appointments"
                className="rounded-lg border border-gray-200 p-3 transition hover:border-cyan-300 hover:bg-cyan-50/60 dark:border-gray-700 dark:hover:border-cyan-700 dark:hover:bg-cyan-900/20"
              >
                <p className="font-medium text-gray-900 dark:text-white">Open session queue</p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Confirm or cancel pending appointment requests.
                </p>
              </Link>
              <Link
                href="/consultant/availability"
                className="rounded-lg border border-gray-200 p-3 transition hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-gray-700 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/20"
              >
                <p className="font-medium text-gray-900 dark:text-white">
                  Adjust weekly availability
                </p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Update slots and block dates to avoid scheduling conflicts.
                </p>
              </Link>
              <Link
                href="/consultant/profile"
                className="rounded-lg border border-gray-200 p-3 transition hover:border-violet-300 hover:bg-violet-50/60 dark:border-gray-700 dark:hover:border-violet-700 dark:hover:bg-violet-900/20"
              >
                <p className="font-medium text-gray-900 dark:text-white">
                  Improve profile visibility
                </p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Update expertise and rates to attract better-fit students.
                </p>
              </Link>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200">
              <Clock3 className="h-4 w-4" />
              <p className="text-sm font-medium">Tip of the day</p>
            </div>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Keep at least two alternative slots on each weekday to reduce cancellations and
              improve booking consistency.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
          <p className="mt-2 break-words text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
            {value}
          </p>
        </div>
        <div className="rounded-lg bg-cyan-100 p-2 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300">
          {icon}
        </div>
      </div>
    </Card>
  );
}

function ProgressRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'emerald' | 'amber';
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-gray-700 dark:text-gray-300">{label}</span>
        <span className="font-semibold text-gray-900 dark:text-white">{value}%</span>
      </div>
      <progress
        className={`h-2 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full dark:[&::-webkit-progress-bar]:bg-gray-700 ${
          tone === 'emerald'
            ? '[&::-webkit-progress-value]:bg-emerald-500 dark:[&::-webkit-progress-value]:bg-emerald-400 [&::-moz-progress-bar]:bg-emerald-500 dark:[&::-moz-progress-bar]:bg-emerald-400'
            : '[&::-webkit-progress-value]:bg-amber-500 dark:[&::-webkit-progress-value]:bg-amber-400 [&::-moz-progress-bar]:bg-amber-500 dark:[&::-moz-progress-bar]:bg-amber-400'
        }`}
        max={100}
        value={Math.min(Math.max(value, 0), 100)}
      />
    </div>
  );
}

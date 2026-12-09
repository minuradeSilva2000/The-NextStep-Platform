'use client';

import Link from 'next/link';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  Award,
  Bell,
  Briefcase,
  Calendar,
  FileBadge2,
  FileText,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useMyApplications } from '@/hooks/useApplications';
import { useStudentProfile } from '@/hooks/useUsers';
import { useUnreadNoticeCount } from '@/hooks/useNotices';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useStudentAnalytics } from '@/hooks/useAnalytics';

export default function StudentDashboardPage() {
  const { data, isLoading } = useStudentAnalytics();
  const user = useAuthStore((state) => state.user);
  const { data: appData, isLoading: isAppLoading } = useMyApplications(1);
  const { data: profile, isLoading: isProfileLoading } = useStudentProfile();
  const { data: unreadNotices = 0 } = useUnreadNoticeCount();

  const applications = appData?.data || [];

  const totalApplications = applications.length;
  const statusLabel = (status: string) => status.replace('_', ' ');

  const profileChecks = [
    Boolean(profile?.first_name),
    Boolean(profile?.last_name),
    Boolean(profile?.phone),
    Boolean(profile?.university),
    Boolean(profile?.degree),
    Boolean(profile?.bio),
    Boolean(profile?.skills?.length),
    Boolean(profile?.city),
  ];
  const completedProfileFields = profileChecks.filter(Boolean).length;
  const profileCompletion = Math.round((completedProfileFields / profileChecks.length) * 100);

  const welcomeName = user?.name || user?.email?.split('@')[0] || 'Student';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Welcome back, {welcomeName}
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Track applications, interview readiness, and opportunities matched for you.
          </p>
        </div>
        <Link href="/jobs">
          <Button icon={<Briefcase className="h-4 w-4" />}>Browse Jobs</Button>
        </Link>
      </div>

      {isLoading || isProfileLoading || !data ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Applications"
              value={data.kpis.total_applications}
              icon={<FileText className="h-5 w-5" />}
            />
            <KpiCard
              title="Avg Quiz Score"
              value={`${data.kpis.avg_quiz_score.toFixed(1)}%`}
              icon={<Award className="h-5 w-5" />}
            />
            <KpiCard
              title="Upcoming Appointments"
              value={data.kpis.upcoming_appointments}
              icon={<Calendar className="h-5 w-5" />}
            />
            <KpiCard
              title="Appointment History"
              value={data.kpis.appointment_history_count}
              icon={<Calendar className="h-5 w-5" />}
            />
          </div>

          <Card className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-300">Profile Completion</p>
                <p className="mt-1 text-2xl font-semibold">{profileCompletion}% complete</p>
                <p className="mt-1 text-sm text-slate-300">
                  A complete profile helps recruiters shortlist you faster.
                </p>
              </div>
              <div className="w-full md:w-64">
                <div className="h-2 w-full rounded-full bg-slate-700">
                  <div
                    className="h-2 rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
                  <span>
                    {completedProfileFields} / {profileChecks.length} fields
                  </span>
                  <Link
                    href="/student/profile"
                    className="font-medium text-emerald-300 hover:text-emerald-200"
                  >
                    Complete now
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Application Status Summary
              </h2>
              <ResponsiveContainer width="100%" height={288}>
                <BarChart data={data.application_status_summary}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16a34a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Recent Applications
              </h2>
              <div className="space-y-3">
                {data.recent_applications.length ? (
                  data.recent_applications.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {item.job_title}
                        </p>
                        <Badge variant="info">{item.status.replaceAll('_', ' ')}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        {item.company_name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(item.applied_at).toLocaleString()}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No application history yet.
                  </p>
                )}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Applications
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {totalApplications}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Unread Notices
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {unreadNotices}
                  </p>
                </div>
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <Bell className="w-6 h-6 text-indigo-600 dark:text-indigo-300" />
                </div>
              </div>
            </Card>
          </div>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h2>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <Link
                href="/student/profile"
                className="rounded-lg border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/60 dark:border-gray-700 dark:hover:border-blue-700 dark:hover:bg-blue-900/20"
              >
                <UserCircle className="mb-2 h-5 w-5 text-blue-600 dark:text-blue-300" />
                <p className="font-medium text-gray-900 dark:text-white">Edit Profile</p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Keep your profile up to date
                </p>
              </Link>
              <Link
                href="/student/cv"
                className="rounded-lg border border-gray-200 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/60 dark:border-gray-700 dark:hover:border-emerald-700 dark:hover:bg-emerald-900/20"
              >
                <FileBadge2 className="mb-2 h-5 w-5 text-emerald-600 dark:text-emerald-300" />
                <p className="font-medium text-gray-900 dark:text-white">Build CV</p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Generate a recruiter-ready resume
                </p>
              </Link>
              <Link
                href="/student/settings"
                className="rounded-lg border border-gray-200 p-4 transition hover:border-amber-300 hover:bg-amber-50/60 dark:border-gray-700 dark:hover:border-amber-700 dark:hover:bg-amber-900/20"
              >
                <ShieldCheck className="mb-2 h-5 w-5 text-amber-600 dark:text-amber-300" />
                <p className="font-medium text-gray-900 dark:text-white">Change Password</p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Improve account security
                </p>
              </Link>
              <Link
                href="/jobs"
                className="rounded-lg border border-gray-200 p-4 transition hover:border-violet-300 hover:bg-violet-50/60 dark:border-gray-700 dark:hover:border-violet-700 dark:hover:bg-violet-900/20"
              >
                <Briefcase className="mb-2 h-5 w-5 text-violet-600 dark:text-violet-300" />
                <p className="font-medium text-gray-900 dark:text-white">Find Jobs</p>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Discover roles that match your skills
                </p>
              </Link>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recommended Jobs
              </h2>
              <Link href="/jobs">
                <Button variant="ghost" size="sm">
                  View All Jobs
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.recommended_jobs.length ? (
                data.recommended_jobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <p className="font-medium text-gray-900 dark:text-white">{job.title}</p>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                      {job.company_name}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {job.location || 'Remote'} · {job.job_type || 'N/A'}
                    </p>
                    <p className="mt-2 text-xs text-blue-600 dark:text-blue-300">
                      Skill matches: {job.skill_match_count}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No recommendations available yet.
                </p>
              )}
            </div>
          </Card>
        </>
      )}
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
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          {icon}
        </div>
      </div>
    </Card>
  );
}

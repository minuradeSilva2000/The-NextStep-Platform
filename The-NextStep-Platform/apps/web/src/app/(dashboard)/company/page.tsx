'use client';

import Link from 'next/link';
import { ArrowRight, BriefcaseBusiness, Eye, Funnel, Plus, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useCompanyAnalytics } from '@/hooks/useAnalytics';

export default function CompanyDashboardPage() {
  const { data, isLoading } = useCompanyAnalytics();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Company Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Monitor job performance, candidate flow, and hiring conversion in one view.
          </p>
        </div>
        <Link href="/company/jobs/new">
          <Button>Post New Job</Button>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/company/profile">
            <Button variant="outline">Update Profile</Button>
          </Link>
          <Link href="/company/jobs/new">
            <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
              Post New Job
            </Button>
          </Link>
        </div>
      </div>

      {isLoading || !data ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            <KpiCard
              title="Total Jobs"
              value={data.kpis.total_jobs}
              icon={<BriefcaseBusiness className="h-5 w-5" />}
            />
            <KpiCard
              title="Job Views"
              value={data.kpis.total_job_views}
              icon={<Eye className="h-5 w-5" />}
            />
            <KpiCard
              title="Applications"
              value={data.kpis.total_applications}
              icon={<Users className="h-5 w-5" />}
            />
            <KpiCard
              title="Hires"
              value={data.kpis.total_hires}
              icon={<Funnel className="h-5 w-5" />}
            />
            <KpiCard
              title="Hire Rate"
              value={`${data.kpis.hire_rate}%`}
              icon={<ArrowRight className="h-5 w-5" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Applicant Funnel
              </h2>
              <ResponsiveContainer width="100%" height={288}>
                <BarChart data={data.application_funnel}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Top Performing Jobs
              </h2>
              <div className="space-y-3">
                {data.top_jobs.length ? (
                  data.top_jobs.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-gray-900 dark:text-white">{job.title}</p>
                        <Badge variant={job.status === 'active' ? 'success' : 'warning'}>
                          {job.status.replaceAll('_', ' ')}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        {job.applications_count} applications · {job.views_count} views
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No job metrics available yet.
                  </p>
                )}
              </div>
            </Card>
          </div>

          <Card>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Applications
              </h2>
              <Link href="/company/jobs">
                <Button variant="ghost" size="sm">
                  Manage Jobs
                </Button>
              </Link>
            </div>
            <div className="space-y-3">
              {data.recent_applications.length ? (
                data.recent_applications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {app.candidate_name}
                      </p>
                      <Badge variant="info">{app.status.replaceAll('_', ' ')}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{app.job_title}</p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(app.applied_at).toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No recent applicants yet.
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
        <div className="rounded-lg bg-blue-100 p-2 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
          {icon}
        </div>
      </div>
    </Card>
  );
}

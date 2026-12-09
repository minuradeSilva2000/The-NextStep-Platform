'use client';

import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { useAdminAnalytics } from '@/hooks/useAnalytics';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const roleColors = ['#2563eb', '#16a34a', '#f59e0b', '#0891b2'];

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminAnalytics();

  const usersByRole = data
    ? [
        { name: 'Students', value: data.kpis.users_by_role.student },
        { name: 'Companies', value: data.kpis.users_by_role.company },
        { name: 'Consultants', value: data.kpis.users_by_role.consultant },
        { name: 'Admins', value: data.kpis.users_by_role.admin },
      ]
    : [];

  const pipeline = data
    ? [
        { name: 'Jobs', total: data.kpis.total_jobs, active: data.kpis.active_jobs },
        {
          name: 'Applications',
          total: data.kpis.total_applications,
          active: data.kpis.hired_applications,
        },
        {
          name: 'Complaints',
          total: data.kpis.total_complaints,
          active: data.kpis.unresolved_complaints,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Platform-wide reporting for users, hiring pipeline, revenue, and operational health.
        </p>
      </div>

      {isLoading || !data ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
            <Card>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {data.kpis.total_users}
              </p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600 dark:text-gray-400">Jobs</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {data.kpis.total_jobs}
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {data.kpis.active_jobs} active
              </p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600 dark:text-gray-400">Applications</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {data.kpis.total_applications}
              </p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {data.kpis.hired_applications} hired
              </p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600 dark:text-gray-400">Revenue</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                ${data.kpis.total_revenue.toLocaleString()}
              </p>
            </Card>
            <Card>
              <p className="text-sm text-gray-600 dark:text-gray-400">Complaints</p>
              <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                {data.kpis.total_complaints}
              </p>
              <p className="mt-1 text-xs text-red-500">
                {data.kpis.unresolved_complaints} unresolved
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Users By Role
              </h2>
              <ResponsiveContainer width="100%" height={288}>
                <PieChart>
                  <Pie data={usersByRole} dataKey="value" nameKey="name" outerRadius={110} label>
                    {usersByRole.map((entry, index) => (
                      <Cell key={entry.name} fill={roleColors[index % roleColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            <Card>
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                Pipeline Health
              </h2>
              <ResponsiveContainer width="100%" height={288}>
                <BarChart data={pipeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="active" fill="#16a34a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card>
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
              Recent Activity
            </h2>
            <div className="space-y-3">
              {data.recent_activity.length ? (
                data.recent_activity.map((item, idx) => (
                  <div
                    key={`${item.created_at}-${idx}`}
                    className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                  >
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.action}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Entity: {item.entity || 'n/a'}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">No activity logs yet.</p>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

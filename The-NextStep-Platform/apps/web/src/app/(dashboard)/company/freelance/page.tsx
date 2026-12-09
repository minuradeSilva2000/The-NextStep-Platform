'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  listCompanyFreelanceProjects,
  getFreelanceProjectById,
} from '@/services/freelance.service';
import { TrashIcon, PencilIcon, EyeIcon } from 'lucide-react';

export default function CompanyFreelancePage() {
  const queryClient = useQueryClient();

  const {
    data: projects = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['company-freelance-projects'],
    queryFn: listCompanyFreelanceProjects,
  });

  const deleteMutation = useMutation({
    mutationFn: async (projectId: string) => {
      // TODO: Implement DELETE /api/freelance/:id endpoint if not already done
      // For now, we'll just show a toast as placeholder
      throw new Error('Delete endpoint not yet implemented');
    },
    onSuccess: () => {
      toast.success('Project deleted');
      queryClient.invalidateQueries({ queryKey: ['company-freelance-projects'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || error.message || 'Failed to delete project');
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Freelance Projects
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Post projects and manage bids from freelancers.
            </p>
          </div>
          <Link
            href="/company/freelance/new"
            className="rounded-md bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition"
          >
            Post New Project
          </Link>
        </div>

        {isLoading ? (
          <p className="text-gray-600 dark:text-gray-400">Loading your projects...</p>
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You haven't posted any freelance projects yet.
            </p>
            <Link
              href="/company/freelance/new"
              className="inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Create Your First Project
            </Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-100 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Project
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Budget
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Assigned Student
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Created
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {projects.map((project) => {
                  const createdDate = new Date(project.created_at).toLocaleDateString();
                  const assignedName = project.assigned_first_name
                    ? `${project.assigned_first_name} ${project.assigned_last_name || ''}`
                    : 'Not assigned';

                  return (
                    <tr
                      key={project.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {project.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                            {project.description}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                            project.status === 'open'
                              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                              : project.status === 'in_progress'
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                                : project.status === 'completed'
                                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                          }`}
                        >
                          {project.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                        {project.currency} {project.budget_min ?? 0} - {project.budget_max ?? 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                        {assignedName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {createdDate}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/freelance/${project.id}`}
                            className="rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
                            title="View project details"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </Link>
                          {project.status === 'open' && (
                            <Link
                              href={`/company/freelance/${project.id}/bids`}
                              className="rounded-md bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 transition"
                              title="View and manage bids"
                            >
                              Bids
                            </Link>
                          )}
                          <Link
                            href={`/company/freelance/${project.id}/agreement`}
                            className="rounded-md bg-purple-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-purple-700 transition"
                            title="Manage work agreement"
                          >
                            Agreement
                          </Link>
                          <Link
                            href={`/freelance/${project.id}/milestones`}
                            className="rounded-md bg-amber-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-amber-700 transition"
                            title="View milestones"
                          >
                            Milestones
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

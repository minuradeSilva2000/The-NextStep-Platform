'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  acceptFreelanceBid,
  getFreelanceBids,
  getFreelanceProjectById,
  rejectFreelanceBid,
} from '@/services/freelance.service';

export default function CompanyFreelanceBidsPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const queryClient = useQueryClient();

  const { data: project } = useQuery({
    queryKey: ['freelance-project', projectId],
    queryFn: () => getFreelanceProjectById(projectId),
    enabled: Boolean(projectId),
  });

  const { data: bids = [], isLoading } = useQuery({
    queryKey: ['freelance-bids', projectId],
    queryFn: () => getFreelanceBids(projectId),
    enabled: Boolean(projectId),
  });

  const acceptMutation = useMutation({
    mutationFn: (bidId: string) => acceptFreelanceBid(projectId, bidId),
    onSuccess: () => {
      toast.success('Bid accepted');
      queryClient.invalidateQueries({ queryKey: ['freelance-bids', projectId] });
      queryClient.invalidateQueries({ queryKey: ['freelance-project', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to accept bid');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (bidId: string) => rejectFreelanceBid(projectId, bidId),
    onSuccess: () => {
      toast.success('Bid rejected');
      queryClient.invalidateQueries({ queryKey: ['freelance-bids', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to reject bid');
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Project Bids</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {project?.title ?? 'Loading project...'}
            </p>
          </div>
          <Link
            href={`/company/freelance/${projectId}/agreement`}
            className="rounded-md bg-gray-900 dark:bg-gray-100 px-3 py-2 text-sm font-medium text-white dark:text-gray-900"
          >
            Go to Agreement
          </Link>
        </div>

        {isLoading ? (
          <p className="text-gray-600 dark:text-gray-400">Loading bids...</p>
        ) : bids.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 text-gray-600 dark:text-gray-400">
            No bids yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-100 dark:bg-gray-700/50 text-left text-gray-700 dark:text-gray-200">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Bid</th>
                  <th className="px-4 py-3">Timeline</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {bids.map((bid) => (
                  <tr key={bid.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {bid.first_name} {bid.last_name}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400">{bid.student_email}</p>
                      <p className="mt-1 text-gray-600 dark:text-gray-300">{bid.proposal}</p>
                    </td>
                    <td className="px-4 py-3">
                      {project?.currency} {bid.bid_amount}
                    </td>
                    <td className="px-4 py-3">{bid.timeline_days ?? 'N/A'} days</td>
                    <td className="px-4 py-3">{bid.status}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => acceptMutation.mutate(bid.id)}
                          disabled={
                            bid.status !== 'pending' ||
                            acceptMutation.isPending ||
                            rejectMutation.isPending
                          }
                          className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => rejectMutation.mutate(bid.id)}
                          disabled={
                            bid.status !== 'pending' ||
                            rejectMutation.isPending ||
                            acceptMutation.isPending
                          }
                          className="rounded-md bg-rose-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

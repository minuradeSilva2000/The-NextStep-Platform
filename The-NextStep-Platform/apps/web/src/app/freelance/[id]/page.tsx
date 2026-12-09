'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  createFreelanceBid,
  getFreelanceProjectById,
  getMilestones,
} from '@/services/freelance.service';
import { useAuthStore } from '@/stores/authStore';

export default function FreelanceProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const role = useAuthStore((state) => state.user?.role);
  const queryClient = useQueryClient();

  const [bidAmount, setBidAmount] = useState('');
  const [timelineDays, setTimelineDays] = useState('');
  const [proposal, setProposal] = useState('');
  const [isBidOpen, setIsBidOpen] = useState(false);

  const { data: project, isLoading } = useQuery({
    queryKey: ['freelance-project', projectId],
    queryFn: () => getFreelanceProjectById(projectId),
    enabled: Boolean(projectId),
  });

  const { data: milestones = [] } = useQuery({
    queryKey: ['milestones', projectId],
    queryFn: () => getMilestones(projectId),
    enabled: Boolean(projectId),
  });

  const bidMutation = useMutation({
    mutationFn: () =>
      createFreelanceBid(projectId, {
        bidAmount: Number(bidAmount),
        timelineDays: timelineDays ? Number(timelineDays) : undefined,
        proposal,
      }),
    onSuccess: () => {
      toast.success('Bid submitted');
      setBidAmount('');
      setTimelineDays('');
      setProposal('');
      setIsBidOpen(false);
      queryClient.invalidateQueries({ queryKey: ['freelance-project', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to submit bid');
    },
  });

  const onSubmitBid = (e: FormEvent) => {
    e.preventDefault();
    bidMutation.mutate();
  };

  if (isLoading || !project) {
    return <div className="p-8 text-gray-600 dark:text-gray-400">Loading project...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/freelance"
          className="text-sm font-medium text-indigo-700 dark:text-indigo-300 hover:underline"
        >
          Back to freelance board
        </Link>

        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Posted by {project.company_name ?? 'Company'}
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {project.status}
            </span>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-gray-700 dark:text-gray-300">
            {project.description}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-gray-700 dark:text-gray-300">
            <p>
              <span className="font-semibold">Budget:</span> {project.currency}{' '}
              {project.budget_min ?? 0} - {project.budget_max ?? 'N/A'}
            </p>
            <p>
              <span className="font-semibold">Deadline:</span>{' '}
              {project.deadline ? project.deadline.slice(0, 10) : 'Not specified'}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(project.skills_required ?? []).map((s) => (
              <span
                key={s}
                className="rounded-full bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/freelance/${project.id}/milestones`}
              className="rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              View Milestones
            </Link>
            {role === 'company' && (
              <>
                <Link
                  href={`/company/freelance/${project.id}/bids`}
                  className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
                >
                  Review Bids
                </Link>
                <Link
                  href={`/company/freelance/${project.id}/agreement`}
                  className="rounded-md bg-gray-900 dark:bg-gray-100 px-3 py-2 text-sm font-medium text-white dark:text-gray-900"
                >
                  Manage Agreement
                </Link>
              </>
            )}
            {role === 'student' && project.status === 'open' && (
              <button
                onClick={() => setIsBidOpen(true)}
                className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white"
              >
                Place Bid
              </button>
            )}
          </div>
        </section>

        {isBidOpen && role === 'student' && (
          <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Bid Drawer</h2>
            <form className="mt-4 space-y-3" onSubmit={onSubmitBid}>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="Bid amount"
                  required
                  className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
                />
                <input
                  type="number"
                  value={timelineDays}
                  onChange={(e) => setTimelineDays(e.target.value)}
                  placeholder="Timeline (days)"
                  className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
                />
              </div>
              <textarea
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                placeholder="Write your proposal"
                required
                minLength={20}
                rows={5}
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={bidMutation.isPending}
                  className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                >
                  {bidMutation.isPending ? 'Submitting...' : 'Submit Bid'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsBidOpen(false)}
                  className="rounded-md border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Milestone Snapshot
          </h2>
          {milestones.length === 0 ? (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">No milestones yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300">
              {milestones.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between rounded-md bg-gray-50 dark:bg-gray-700/40 p-3"
                >
                  <span>{m.title}</span>
                  <span className="font-medium">
                    {project.currency} {m.amount} • {m.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

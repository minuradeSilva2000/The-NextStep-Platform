'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  approveMilestone,
  createMilestone,
  getFreelanceProjectById,
  getMilestones,
  submitMilestone,
} from '@/services/freelance.service';
import { useAuthStore } from '@/stores/authStore';

export default function MilestonesPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const role = useAuthStore((state) => state.user?.role);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [submissionNotesById, setSubmissionNotesById] = useState<Record<string, string>>({});

  const { data: project } = useQuery({
    queryKey: ['freelance-project', projectId],
    queryFn: () => getFreelanceProjectById(projectId),
    enabled: Boolean(projectId),
  });

  const { data: milestones = [], isLoading } = useQuery({
    queryKey: ['milestones', projectId],
    queryFn: () => getMilestones(projectId),
    enabled: Boolean(projectId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createMilestone(projectId, {
        title,
        amount: Number(amount),
        dueDate: dueDate || undefined,
        description: description || undefined,
      }),
    onSuccess: () => {
      toast.success('Milestone added');
      setTitle('');
      setAmount('');
      setDueDate('');
      setDescription('');
      queryClient.invalidateQueries({ queryKey: ['milestones', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to add milestone');
    },
  });

  const submitMutation = useMutation({
    mutationFn: (milestoneId: string) =>
      submitMilestone(milestoneId, {
        submissionNotes: submissionNotesById[milestoneId] || 'Submitted by student',
      }),
    onSuccess: () => {
      toast.success('Milestone submitted');
      queryClient.invalidateQueries({ queryKey: ['milestones', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to submit milestone');
    },
  });

  const approveMutation = useMutation({
    mutationFn: (milestoneId: string) => approveMilestone(milestoneId),
    onSuccess: () => {
      toast.success('Milestone approved and payment created');
      queryClient.invalidateQueries({ queryKey: ['milestones', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to approve milestone');
    },
  });

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-5xl space-y-5">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Milestones</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Project: {project?.title ?? 'Loading...'}
            </p>
          </div>
          <Link
            href="/payments"
            className="rounded-md bg-gray-900 dark:bg-gray-100 px-3 py-2 text-sm font-medium text-white dark:text-gray-900"
          >
            Payment History
          </Link>
        </header>

        {role === 'company' && (
          <form
            onSubmit={onCreate}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 space-y-3"
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Add Milestone</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
                required
              />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount"
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
                required
              />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description"
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
            </div>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
            >
              {createMutation.isPending ? 'Adding...' : 'Add Milestone'}
            </button>
          </form>
        )}

        {isLoading ? (
          <p className="text-gray-600 dark:text-gray-400">Loading milestones...</p>
        ) : milestones.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 text-gray-600 dark:text-gray-400">
            No milestones defined yet.
          </p>
        ) : (
          <section className="space-y-3">
            {milestones.map((milestone, idx) => (
              <article
                key={milestone.id}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {idx + 1}. {milestone.title}
                  </h3>
                  <span className="rounded-full bg-gray-100 dark:bg-gray-700 px-3 py-1 text-xs font-medium text-gray-700 dark:text-gray-200">
                    {milestone.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {milestone.description || 'No description'}
                </p>
                <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                  Amount: {project?.currency ?? 'USD'} {milestone.amount} | Due:{' '}
                  {milestone.due_date ? milestone.due_date.slice(0, 10) : 'N/A'}
                </p>

                {role === 'student' && milestone.status === 'pending' && (
                  <div className="mt-3 space-y-2">
                    <textarea
                      value={submissionNotesById[milestone.id] || ''}
                      onChange={(e) =>
                        setSubmissionNotesById((prev) => ({
                          ...prev,
                          [milestone.id]: e.target.value,
                        }))
                      }
                      placeholder="Submission notes"
                      rows={3}
                      className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2 text-sm"
                    />
                    <button
                      onClick={() => submitMutation.mutate(milestone.id)}
                      disabled={submitMutation.isPending}
                      className="rounded-md bg-indigo-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Submit Milestone
                    </button>
                  </div>
                )}

                {role === 'company' && milestone.status === 'submitted' && (
                  <div className="mt-3">
                    <button
                      onClick={() => approveMutation.mutate(milestone.id)}
                      disabled={approveMutation.isPending}
                      className="rounded-md bg-emerald-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      Approve and Trigger Payment
                    </button>
                  </div>
                )}
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

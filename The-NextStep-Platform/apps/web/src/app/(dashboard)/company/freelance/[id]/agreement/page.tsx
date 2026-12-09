'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  createWorkAgreement,
  getFreelanceProjectById,
  getWorkAgreement,
  signWorkAgreement,
} from '@/services/freelance.service';

export default function CompanyAgreementPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const queryClient = useQueryClient();

  const [terms, setTerms] = useState('Milestone-based delivery and payment terms apply.');
  const [agreedAmount, setAgreedAmount] = useState('');

  const { data: project } = useQuery({
    queryKey: ['freelance-project', projectId],
    queryFn: () => getFreelanceProjectById(projectId),
    enabled: Boolean(projectId),
  });

  const { data: agreement, isLoading } = useQuery({
    queryKey: ['work-agreement', projectId],
    queryFn: () => getWorkAgreement(projectId),
    enabled: Boolean(projectId),
    retry: false,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createWorkAgreement(projectId, {
        terms,
        agreedAmount: agreedAmount ? Number(agreedAmount) : undefined,
        currency: project?.currency,
      }),
    onSuccess: () => {
      toast.success('Agreement generated');
      queryClient.invalidateQueries({ queryKey: ['work-agreement', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create agreement');
    },
  });

  const signMutation = useMutation({
    mutationFn: () => signWorkAgreement(projectId),
    onSuccess: () => {
      toast.success('Agreement signed');
      queryClient.invalidateQueries({ queryKey: ['work-agreement', projectId] });
      queryClient.invalidateQueries({ queryKey: ['freelance-project', projectId] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to sign agreement');
    },
  });

  const onCreateAgreement = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-4xl space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Work Agreement</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Project: {project?.title ?? 'Loading...'}
        </p>

        <div className="flex gap-3">
          <Link
            href={`/company/freelance/${projectId}/bids`}
            className="rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm"
          >
            Back to Bids
          </Link>
          <Link
            href={`/freelance/${projectId}/milestones`}
            className="rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm"
          >
            View Milestones
          </Link>
        </div>

        {!agreement && !isLoading && (
          <form
            onSubmit={onCreateAgreement}
            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 space-y-3"
          >
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Generate Agreement
            </h2>
            <textarea
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              rows={5}
              className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              minLength={20}
              required
            />
            <input
              type="number"
              value={agreedAmount}
              onChange={(e) => setAgreedAmount(e.target.value)}
              placeholder="Agreed amount"
              className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
            >
              {createMutation.isPending ? 'Generating...' : 'Generate Agreement'}
            </button>
          </form>
        )}

        {agreement && (
          <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Agreement Details
            </h2>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {agreement.terms}
            </p>
            <p className="mt-3 text-sm text-gray-700 dark:text-gray-300">
              Agreed Amount: {agreement.currency} {agreement.agreed_amount}
            </p>
            <div className="mt-3 text-sm text-gray-700 dark:text-gray-300 space-y-1">
              <p>Company Signed: {agreement.company_signed ? 'Yes' : 'No'}</p>
              <p>Student Signed: {agreement.student_signed ? 'Yes' : 'No'}</p>
            </div>
            <button
              onClick={() => signMutation.mutate()}
              disabled={signMutation.isPending}
              className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
            >
              {signMutation.isPending ? 'Signing...' : 'Sign as Company'}
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

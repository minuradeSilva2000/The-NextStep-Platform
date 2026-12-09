'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { initiatePayment, listPayments } from '@/services/freelance.service';

export default function PaymentsPage() {
  const queryClient = useQueryClient();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: listPayments,
  });

  const initiateMutation = useMutation({
    mutationFn: (paymentId: string) => initiatePayment({ paymentId, gateway: 'stripe' }),
    onSuccess: (result) => {
      toast.success('Payment initiated. Redirecting to gateway...');
      window.open(result.checkoutUrl, '_blank', 'noopener,noreferrer');
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to initiate payment');
    },
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payment History</h1>

        {isLoading ? (
          <p className="text-gray-600 dark:text-gray-400">Loading payments...</p>
        ) : payments.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 text-gray-600 dark:text-gray-400">
            No payments found.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              <thead className="bg-gray-100 dark:bg-gray-700/50 text-left text-gray-700 dark:text-gray-200">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Milestone</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Gateway</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td className="px-4 py-3">{payment.project_title ?? payment.project_id}</td>
                    <td className="px-4 py-3">{payment.milestone_title ?? 'N/A'}</td>
                    <td className="px-4 py-3">
                      {payment.currency} {payment.amount}
                    </td>
                    <td className="px-4 py-3">{payment.status}</td>
                    <td className="px-4 py-3">{payment.gateway ?? 'N/A'}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => initiateMutation.mutate(payment.id)}
                        disabled={
                          initiateMutation.isPending ||
                          (payment.status !== 'pending' && payment.status !== 'processing')
                        }
                        className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                      >
                        Pay
                      </button>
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

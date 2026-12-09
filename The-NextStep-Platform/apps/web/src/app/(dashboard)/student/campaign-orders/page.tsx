'use client';

import Link from 'next/link';
import { ArrowRight, ShoppingCart } from 'lucide-react';
import { Badge, Button, Card, Spinner } from '@/components/ui';
import { useMyCampaignContributions } from '@/hooks/useCampaigns';

export default function StudentCampaignOrdersPage() {
  const { data, isLoading } = useMyCampaignContributions();
  const contributions = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Campaign Orders</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your campaign contributions and payment verification status.
          </p>
        </div>
        <Link href="/events">
          <Button icon={<ArrowRight className="h-4 w-4" />}>Browse campaigns</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : contributions.length ? (
        <div className="space-y-4">
          {contributions.map((contribution) => (
            <Card key={contribution.id} className="border-slate-200/80 dark:border-slate-700">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      {contribution.campaign_title || 'Campaign'}
                    </h2>
                    <Badge
                      variant={
                        contribution.payment_status === 'completed'
                          ? 'success'
                          : contribution.payment_status === 'pending'
                            ? 'warning'
                            : 'gray'
                      }
                    >
                      {contribution.payment_status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Contributed on {new Date(contribution.contributed_at).toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Amount: ${Number(contribution.amount || 0).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Transaction Ref: {contribution.transaction_ref || 'Not provided'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={`/events/${contribution.campaign_id}`}>
                    <Button variant="outline" size="sm">
                      View campaign
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Ordered items
                </p>
                {(contribution.selected_items || []).length ? (
                  <div className="flex flex-wrap gap-2">
                    {contribution.selected_items.map((item) => (
                      <Badge key={`${contribution.id}-${item.item_id}`} variant="info">
                        {item.item_name} x {item.quantity}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No item details available.
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="py-14 text-center">
            <ShoppingCart className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
              No campaign orders yet
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Start by supporting an active campaign.
            </p>
            <div className="mt-4">
              <Link href="/events">
                <Button>Go to campaigns</Button>
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

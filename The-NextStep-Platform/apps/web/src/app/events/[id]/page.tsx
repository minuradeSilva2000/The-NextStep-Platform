'use client';

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Banknote, CheckCircle2, Gift, Plus, Minus, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card, Input, Spinner, Textarea } from '@/components/ui';
import { useCampaign, useSubmitContribution } from '@/hooks/useCampaigns';
import type { CampaignItem } from '@/types/campaign.types';

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>();
  const campaignId = params?.id ?? '';
  const { data, isLoading } = useCampaign(campaignId);
  const submitMutation = useSubmitContribution();
  const [selection, setSelection] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [paymentProofUrl, setPaymentProofUrl] = useState('');

  const selectedItems = useMemo(
    () =>
      (data?.items || [])
        .map((item) => ({ item, quantity: selection[item.id] ?? 0 }))
        .filter((entry) => entry.quantity > 0),
    [data?.items, selection]
  );

  const total = selectedItems.reduce(
    (sum, entry) => sum + Number(entry.item.unit_price) * entry.quantity,
    0
  );

  const updateQuantity = (itemId: string, nextValue: number) => {
    setSelection((current) => ({ ...current, [itemId]: Math.max(0, nextValue) }));
  };

  const handleSubmit = async () => {
    if (!data || !selectedItems.length) return;

    await submitMutation.mutateAsync({
      id: data.id,
      payload: {
        selected_items: selectedItems.map((entry) => ({
          item_id: entry.item.id,
          quantity: entry.quantity,
        })),
        notes: notes.trim() || undefined,
        transaction_ref: transactionRef.trim() || undefined,
        payment_proof_url: paymentProofUrl.trim() || undefined,
      },
    });

    setSelection({});
    setNotes('');
    setTransactionRef('');
    setPaymentProofUrl('');
  };

  if (isLoading || !data) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to campaigns
      </Link>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">
                  {data.title}
                </h1>
                <Badge variant={data.status === 'active' ? 'success' : 'gray'}>{data.status}</Badge>
              </div>
              <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                {data.description}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="info">{data.item_count} items</Badge>
                <Badge variant="warning">{data.contribution_count} contributions</Badge>
                <Badge variant="success">{data.completion_percent}% funded</Badge>
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-100">
              <Gift className="h-6 w-6" />
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
              <span>${Number(data.collected_amount || 0).toLocaleString()} raised</span>
              <span>Goal ${Number(data.target_amount || 0).toLocaleString()}</span>
            </div>
            <progress
              className="h-3 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:rounded-full dark:[&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:bg-emerald-500 dark:[&::-webkit-progress-value]:bg-emerald-400 [&::-moz-progress-bar]:bg-emerald-500 dark:[&::-moz-progress-bar]:bg-emerald-400"
              max={100}
              value={Math.min(Math.max(data.completion_percent, 0), 100)}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <MiniStat label="Items" value={data.item_count} />
              <MiniStat label="Days left" value={data.days_left ?? 'Open'} />
              <MiniStat label="Supporters" value={data.contribution_count} />
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <h2 className="font-semibold">Campaign summary</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                <span>Deadline</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {data.deadline ? new Date(data.deadline).toLocaleDateString() : 'No deadline'}
                </span>
              </div>
              <div className="flex justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                <span>Published</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {data.published_at ? new Date(data.published_at).toLocaleString() : 'Not yet'}
                </span>
              </div>
              <div className="flex justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                <span>Verified support</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  ${Number(data.completed_contribution_amount || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Banknote className="h-4 w-4 text-cyan-600" />
              <h2 className="font-semibold">Bank details</h2>
            </div>
            <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {data.bank_details ? (
                <>
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">Bank:</span>{' '}
                    {data.bank_details.bank}
                  </p>
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">
                      Account name:
                    </span>{' '}
                    {data.bank_details.account_name}
                  </p>
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">Account no:</span>{' '}
                    {data.bank_details.account_no}
                  </p>
                </>
              ) : (
                <p>No bank details published yet.</p>
              )}
            </div>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Choose items to support
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Adjust quantities and watch the running contribution total update automatically.
          </p>

          <div className="mt-5 space-y-4">
            {data.items.length ? (
              data.items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  quantity={selection[item.id] ?? 0}
                  onDecrease={() => updateQuantity(item.id, (selection[item.id] ?? 0) - 1)}
                  onIncrease={() => updateQuantity(item.id, (selection[item.id] ?? 0) + 1)}
                  onChange={(value) => updateQuantity(item.id, Number(value) || 0)}
                />
              ))
            ) : (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100">
                <p className="font-medium">This campaign is not ready for contributions yet.</p>
                <p className="mt-1 text-sm">
                  The campaign details are visible, but the item catalog has not been published.
                </p>
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Confirm your contribution
          </h2>
          <div className="mt-4 space-y-4">
            <Textarea
              label="Notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              placeholder="Add a short note for the campaign team."
            />
            <Input
              label="Transaction reference"
              value={transactionRef}
              onChange={(event) => setTransactionRef(event.target.value)}
              placeholder="Reference from your payment transfer"
            />
            <Input
              label="Payment proof URL"
              value={paymentProofUrl}
              onChange={(event) => setPaymentProofUrl(event.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
            <p className="text-sm text-slate-500 dark:text-slate-400">Running total</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900 dark:text-white">
              ${total.toLocaleString()}
            </p>
            <div className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {selectedItems.length ? (
                selectedItems.map((entry) => (
                  <div key={entry.item.id} className="flex items-center justify-between">
                    <span>
                      {entry.item.name} x {entry.quantity}
                    </span>
                    <span>
                      ${(Number(entry.item.unit_price) * entry.quantity).toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <p>No items selected yet.</p>
              )}
            </div>
          </div>

          <Button
            className="mt-5"
            fullWidth
            icon={<CheckCircle2 className="h-4 w-4" />}
            onClick={handleSubmit}
            isLoading={submitMutation.isPending}
            disabled={!selectedItems.length || !data.items.length}
          >
            {data.items.length ? 'Submit contribution' : 'Contributions unavailable'}
          </Button>
        </Card>
      </section>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
      <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 font-semibold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function ItemRow({
  item,
  quantity,
  onDecrease,
  onIncrease,
  onChange,
}: {
  item: CampaignItem;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onChange: (value: number | string) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">{item.name}</h3>
            <Badge variant="info">${Number(item.unit_price).toLocaleString()}</Badge>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {item.description || 'No description provided.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Available quantity: {item.quantity}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Minus className="h-4 w-4" />}
            onClick={onDecrease}
          >
            -
          </Button>
          <Input
            value={quantity}
            onChange={(event) => onChange(Number(event.target.value))}
            type="number"
            min={0}
            max={item.quantity}
            className="w-24 text-center"
          />
          <Button
            variant="outline"
            size="sm"
            icon={<Plus className="h-4 w-4" />}
            onClick={onIncrease}
          >
            +
          </Button>
        </div>
      </div>
    </div>
  );
}

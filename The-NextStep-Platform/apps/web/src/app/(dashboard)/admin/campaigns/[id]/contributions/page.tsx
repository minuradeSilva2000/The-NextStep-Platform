'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Download, ShieldCheck, FileText } from 'lucide-react';
import { Badge, Button, Card, Spinner } from '@/components/ui';
import {
  useAdminCampaign,
  useCampaignContributions,
  useDownloadCampaignReport,
  useVerifyContribution,
} from '@/hooks/useCampaigns';

export default function CampaignContributionsPage() {
  const params = useParams<{ id: string }>();
  const campaignId = params?.id ?? '';
  const { data: campaign, isLoading: campaignLoading } = useAdminCampaign(campaignId);
  const { data, isLoading } = useCampaignContributions(campaignId);
  const verifyMutation = useVerifyContribution();
  const downloadMutation = useDownloadCampaignReport();

  const contributions = data?.data ?? [];

  const downloadReport = async (format: 'csv' | 'pdf') => {
    const blob = await downloadMutation.mutateAsync({ id: campaignId, format });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campaign-${campaignId}-report.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const verifyContribution = async (contributionId: string) => {
    await verifyMutation.mutateAsync(contributionId);
  };

  if (campaignLoading || !campaign) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <Link
        href="/admin/campaigns"
        className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to campaigns
      </Link>

      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr] xl:gap-6">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <div>
              <Badge variant={campaign.status === 'active' ? 'success' : 'gray'}>
                {campaign.status}
              </Badge>
              <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-white">
                {campaign.title}
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {campaign.description}
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <StatCard
              label="Raised"
              value={`$${Number(campaign.collected_amount || 0).toLocaleString()}`}
            />
            <StatCard
              label="Goal"
              value={`$${Number(campaign.target_amount || 0).toLocaleString()}`}
            />
            <StatCard label="Verification" value={`${campaign.completion_percent}%`} />
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <FileText className="h-4 w-4 text-cyan-600" />
            <h2 className="font-semibold">Export report</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Download the contribution report in CSV or PDF for finance and audit review.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              icon={<Download className="h-4 w-4" />}
              onClick={() => downloadReport('csv')}
              isLoading={downloadMutation.isPending}
              className="w-full"
            >
              Export CSV
            </Button>
            <Button
              variant="outline"
              icon={<Download className="h-4 w-4" />}
              onClick={() => downloadReport('pdf')}
              isLoading={downloadMutation.isPending}
              className="w-full"
            >
              Export PDF
            </Button>
          </div>
        </Card>
      </section>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Contributions</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Verify completed contributions and review selected item breakdowns.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : contributions.length ? (
          <div className="mt-5 space-y-3">
            {contributions.map((contribution) => (
              <div
                key={contribution.id}
                className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">
                        {contribution.contributor_name ||
                          contribution.contributor_email ||
                          'Contributor'}
                      </h3>
                      <Badge
                        variant={
                          contribution.payment_status === 'completed' ? 'success' : 'warning'
                        }
                      >
                        {contribution.payment_status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      ${Number(contribution.amount || 0).toLocaleString()} ·{' '}
                      {new Date(contribution.contributed_at).toLocaleString()}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Reference: {contribution.transaction_ref || 'Not provided'}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(contribution.selected_items || []).map((item) => (
                        <Badge key={`${contribution.id}-${item.item_id}`} variant="info">
                          {item.item_name} x {item.quantity}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {contribution.payment_status !== 'completed' ? (
                      <Button
                        icon={<ShieldCheck className="h-4 w-4" />}
                        onClick={() => verifyContribution(contribution.id)}
                        isLoading={verifyMutation.isPending}
                      >
                        Verify
                      </Button>
                    ) : (
                      <Badge variant="success">Verified</Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
            No contributions have been recorded yet.
          </p>
        )}
      </Card>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
      <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 font-semibold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarClock, Edit2, Plus, Search, Send, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Badge, Button, Card, Input, Spinner, Textarea } from '@/components/ui';
import { Modal } from '@/components/ui/Modal';
import {
  useAdminCampaigns,
  useCreateCampaign,
  usePublishCampaign,
  useUpdateCampaign,
} from '@/hooks/useCampaigns';
import type {
  CampaignItemInput,
  CampaignStatus,
  CampaignSummary,
  CreateCampaignInput,
  UpdateCampaignInput,
} from '@/types/campaign.types';

const emptyItem = (): CampaignItemInput => ({
  name: '',
  description: '',
  unit_price: 0,
  quantity: 1,
  image_url: '',
  order_index: 0,
});

const bankDefaults = { bank: '', account_name: '', account_no: '' };

export default function AdminCampaignsPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CampaignStatus | ''>('');
  const [editingCampaign, setEditingCampaign] = useState<CampaignSummary | null>(null);
  const [createForm, setCreateForm] = useState<CreateCampaignInput>({
    title: '',
    description: '',
    target_amount: 0,
    deadline: '',
    status: 'draft',
    cover_image_url: '',
    bank_details: { ...bankDefaults },
    items: [emptyItem()],
  });

  const { data, isLoading } = useAdminCampaigns({
    page,
    limit: 8,
    search: search || undefined,
    status: status || undefined,
  });

  const createMutation = useCreateCampaign();
  const updateMutation = useUpdateCampaign();
  const publishMutation = usePublishCampaign();

  const campaigns = useMemo(() => data?.data ?? [], [data]);

  const totalRaised = useMemo(
    () => campaigns.reduce((sum, campaign) => sum + Number(campaign.collected_amount || 0), 0),
    [campaigns]
  );

  const canPublishCampaign = (itemCount: number) => itemCount > 0;

  const canCreateCampaign =
    createForm.title.trim().length >= 3 &&
    createForm.description.trim().length >= 10 &&
    Number(createForm.target_amount) > 0;

  const hasAnyBankDetails = Boolean(
    createForm.bank_details?.bank?.trim() ||
    createForm.bank_details?.account_name?.trim() ||
    createForm.bank_details?.account_no?.trim()
  );
  const hasCompleteBankDetails = Boolean(
    createForm.bank_details?.bank?.trim() &&
    createForm.bank_details?.account_name?.trim() &&
    createForm.bank_details?.account_no?.trim()
  );

  const handleCreateSubmit = async () => {
    if (!canCreateCampaign) {
      toast.error(
        'Enter a title, a description, and a target amount before creating the campaign.'
      );
      return;
    }

    if (hasAnyBankDetails && !hasCompleteBankDetails) {
      toast.error('Fill all bank detail fields or leave them all blank.');
      return;
    }

    try {
      await createMutation.mutateAsync({
        ...createForm,
        deadline: createForm.deadline || undefined,
        cover_image_url: createForm.cover_image_url || undefined,
        bank_details: hasCompleteBankDetails ? createForm.bank_details : undefined,
        items: createForm.items?.filter((item) => item.name.trim()) as CampaignItemInput[],
      });
      setCreateForm({
        title: '',
        description: '',
        target_amount: 0,
        deadline: '',
        status: 'draft',
        cover_image_url: '',
        bank_details: { ...bankDefaults },
        items: [emptyItem()],
      });
    } catch {
      // Toasts are handled in the mutation hook.
    }
  };

  const handleUpdateSubmit = async () => {
    if (!editingCampaign) return;
    const payload: UpdateCampaignInput = {
      title: editingCampaign.title,
      description: editingCampaign.description,
      target_amount: editingCampaign.target_amount,
      deadline: editingCampaign.deadline || undefined,
      cover_image_url: editingCampaign.cover_image_url || undefined,
      bank_details: editingCampaign.bank_details || undefined,
      status: editingCampaign.status,
    };
    try {
      await updateMutation.mutateAsync({ id: editingCampaign.id, payload });
      setEditingCampaign(null);
    } catch {
      // Toasts are handled in the mutation hook.
    }
  };

  const updateCreateItem = (
    index: number,
    field: keyof CampaignItemInput,
    value: string | number
  ) => {
    setCreateForm((current) => ({
      ...current,
      items: (current.items || []).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updateCreateField = <K extends keyof CreateCampaignInput>(
    field: K,
    value: CreateCampaignInput[K]
  ) => {
    setCreateForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <section className="rounded-3xl border border-slate-200 bg-linear-to-br from-slate-950 via-slate-900 to-emerald-950 p-5 text-white shadow-xl sm:p-8 dark:border-slate-700">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Badge className="bg-white/10 text-white">Campaign Management</Badge>
            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl md:text-4xl">
              Manage event fund campaigns
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Create campaigns, publish drives, and keep donation items aligned with real
              fundraising goals.
            </p>
          </div>
          <div className="grid w-full gap-3 sm:grid-cols-3 lg:w-auto">
            <HeroStat label="Campaigns" value={campaigns.length} />
            <HeroStat label="Raised" value={`$${totalRaised.toLocaleString()}`} />
            <HeroStat label="Visibility" value="Public + verified" />
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr] xl:gap-6">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Create campaign
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Build the campaign and optionally add the initial item catalog.
              </p>
            </div>
            <Sparkles className="h-5 w-5 text-emerald-500" />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Input
              label="Title"
              value={createForm.title}
              onChange={(e) => updateCreateField('title', e.target.value)}
            />
            <Input
              label="Target amount"
              type="number"
              min={1}
              value={createForm.target_amount}
              onChange={(e) => updateCreateField('target_amount', Number(e.target.value))}
            />
            <div className="md:col-span-2">
              <Textarea
                label="Description"
                value={createForm.description}
                onChange={(e) => updateCreateField('description', e.target.value)}
                rows={4}
              />
            </div>
            <Input
              label="Deadline"
              type="date"
              value={createForm.deadline || ''}
              onChange={(e) => updateCreateField('deadline', e.target.value)}
            />
            <Input
              label="Cover image URL"
              value={createForm.cover_image_url || ''}
              onChange={(e) => updateCreateField('cover_image_url', e.target.value)}
            />
            <Input
              label="Bank name"
              value={createForm.bank_details?.bank || ''}
              onChange={(e) =>
                setCreateForm((current) => ({
                  ...current,
                  bank_details: { ...(current.bank_details || bankDefaults), bank: e.target.value },
                }))
              }
            />
            <Input
              label="Account name"
              value={createForm.bank_details?.account_name || ''}
              onChange={(e) =>
                setCreateForm((current) => ({
                  ...current,
                  bank_details: {
                    ...(current.bank_details || bankDefaults),
                    account_name: e.target.value,
                  },
                }))
              }
            />
            <Input
              label="Account number"
              value={createForm.bank_details?.account_no || ''}
              onChange={(e) =>
                setCreateForm((current) => ({
                  ...current,
                  bank_details: {
                    ...(current.bank_details || bankDefaults),
                    account_no: e.target.value,
                  },
                }))
              }
            />
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900 dark:text-white">Initial items</h3>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="h-4 w-4" />}
                onClick={() =>
                  setCreateForm((current) => ({
                    ...current,
                    items: [...(current.items || []), emptyItem()],
                  }))
                }
              >
                Add item
              </Button>
            </div>
            {(createForm.items || []).map((item, index) => (
              <div
                key={`${index}-${item.name}`}
                className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <Input
                    label="Name"
                    value={item.name}
                    onChange={(e) => updateCreateItem(index, 'name', e.target.value)}
                  />
                  <Input
                    label="Unit price"
                    type="number"
                    min={0}
                    value={item.unit_price}
                    onChange={(e) => updateCreateItem(index, 'unit_price', Number(e.target.value))}
                  />
                  <Input
                    label="Quantity"
                    type="number"
                    min={1}
                    value={item.quantity || 1}
                    onChange={(e) => updateCreateItem(index, 'quantity', Number(e.target.value))}
                  />
                  <Input
                    label="Order"
                    type="number"
                    min={0}
                    value={item.order_index || 0}
                    onChange={(e) => updateCreateItem(index, 'order_index', Number(e.target.value))}
                  />
                  <div className="md:col-span-2 xl:col-span-4">
                    <Input
                      label="Description"
                      value={item.description || ''}
                      onChange={(e) => updateCreateItem(index, 'description', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Campaigns must have at least one item before they can be published to students.
            </p>
          </div>

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleCreateSubmit}
              isLoading={createMutation.isPending}
              icon={<Send className="h-4 w-4" />}
              disabled={!canCreateCampaign}
              className="w-full sm:w-auto"
            >
              Create campaign
            </Button>
          </div>
        </Card>

        <Card>
          <div className="grid gap-3 md:grid-cols-[1fr_150px_auto]">
            <Input
              label="Search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search campaigns"
              icon={<Search className="h-4 w-4" />}
            />
            <select
              aria-label="Campaign status filter"
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={status}
              onChange={(e) => setStatus(e.target.value as CampaignStatus | '')}
            >
              <option value="">All</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <div className="flex items-end">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSearch(searchInput.trim());
                  setPage(1);
                }}
              >
                Filter
              </Button>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Spinner size="lg" />
              </div>
            ) : campaigns.length ? (
              campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                          {campaign.title}
                        </h3>
                        <Badge variant={campaign.status === 'active' ? 'success' : 'gray'}>
                          {campaign.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                        {campaign.description}
                      </p>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        ${Number(campaign.collected_amount || 0).toLocaleString()} / $
                        {Number(campaign.target_amount || 0).toLocaleString()} ·{' '}
                        {campaign.item_count} items
                      </p>
                    </div>
                    <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<Edit2 className="h-4 w-4" />}
                        onClick={() => setEditingCampaign(campaign)}
                        className="w-full"
                      >
                        Edit
                      </Button>
                      {campaign.status !== 'active' ? (
                        <Button
                          size="sm"
                          icon={<CalendarClock className="h-4 w-4" />}
                          onClick={() => {
                            if (!canPublishCampaign(campaign.item_count)) {
                              toast.error('Add at least one campaign item before publishing.');
                              return;
                            }

                            publishMutation.mutate(campaign.id);
                          }}
                          disabled={!canPublishCampaign(campaign.item_count)}
                          className="w-full"
                        >
                          Publish
                        </Button>
                      ) : null}
                      <Link
                        href={`/admin/campaigns/${campaign.id}/contributions`}
                        className="w-full"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          icon={<ArrowRight className="h-4 w-4" />}
                        >
                          Contributions
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-slate-200 p-10 text-center dark:border-slate-700">
                <p className="text-sm text-slate-500 dark:text-slate-400">No campaigns found.</p>
              </div>
            )}
          </div>

          {data && data.meta.totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={!data.meta.hasPrev}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!data.meta.hasNext}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </Card>
      </div>

      <Modal
        isOpen={editingCampaign !== null}
        onClose={() => setEditingCampaign(null)}
        title="Edit Campaign"
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditingCampaign(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateSubmit} isLoading={updateMutation.isPending}>
              Save changes
            </Button>
          </>
        }
      >
        {editingCampaign ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Title"
              value={editingCampaign.title}
              onChange={(e) =>
                setEditingCampaign((current) =>
                  current ? { ...current, title: e.target.value } : current
                )
              }
            />
            <Input
              label="Target amount"
              type="number"
              value={editingCampaign.target_amount}
              onChange={(e) =>
                setEditingCampaign((current) =>
                  current ? { ...current, target_amount: Number(e.target.value) } : current
                )
              }
            />
            <div className="md:col-span-2">
              <Textarea
                label="Description"
                value={editingCampaign.description}
                onChange={(e) =>
                  setEditingCampaign((current) =>
                    current ? { ...current, description: e.target.value } : current
                  )
                }
                rows={4}
              />
            </div>
            <Input
              label="Deadline"
              type="date"
              value={editingCampaign.deadline || ''}
              onChange={(e) =>
                setEditingCampaign((current) =>
                  current ? { ...current, deadline: e.target.value } : current
                )
              }
            />
            <Input
              label="Cover image URL"
              value={editingCampaign.cover_image_url || ''}
              onChange={(e) =>
                setEditingCampaign((current) =>
                  current ? { ...current, cover_image_url: e.target.value } : current
                )
              }
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function HeroStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
      <p className="text-xs uppercase tracking-wide text-emerald-100">{label}</p>
      <p className="mt-1 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import {
  useAdminNotices,
  useDeleteNotice,
  useNoticeAnalytics,
  usePublishNotice,
} from '@/hooks/useNotices';
import type { AdminNotice, NoticeStatus } from '@/types/notice.types';
import { BarChart3, CalendarClock, Plus, Search, Trash2 } from 'lucide-react';

const priorityVariantMap: Record<AdminNotice['priority'], 'gray' | 'warning' | 'danger'> = {
  normal: 'gray',
  important: 'warning',
  urgent: 'danger',
};

const statusVariantMap: Record<NoticeStatus, 'gray' | 'warning' | 'info' | 'success'> = {
  draft: 'gray',
  scheduled: 'warning',
  published: 'info',
  archived: 'success',
};

export default function AdminNoticesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState<NoticeStatus | ''>('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [scheduleNoticeId, setScheduleNoticeId] = useState<string | null>(null);
  const [scheduleAt, setScheduleAt] = useState('');
  const [analyticsNoticeId, setAnalyticsNoticeId] = useState<string | null>(null);

  const { data, isLoading } = useAdminNotices({
    page,
    limit: 10,
    status: status || undefined,
    search,
  });
  const { data: analyticsData } = useNoticeAnalytics();

  const deleteMutation = useDeleteNotice();
  const publishMutation = usePublishNotice();

  const selectedAnalytics = useMemo(
    () => analyticsData?.find((item) => item.id === analyticsNoticeId),
    [analyticsData, analyticsNoticeId]
  );

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteMutation.mutateAsync(deleteId);
    setDeleteId(null);
  };

  const handlePublishNow = async (noticeId: string) => {
    await publishMutation.mutateAsync({ id: noticeId, payload: { scheduled_at: null } });
  };

  const handleSchedule = async () => {
    if (!scheduleNoticeId || !scheduleAt) return;
    await publishMutation.mutateAsync({
      id: scheduleNoticeId,
      payload: { scheduled_at: new Date(scheduleAt).toISOString() },
    });
    setScheduleNoticeId(null);
    setScheduleAt('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notice Management</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Create, schedule, publish, and monitor notice read receipts.
          </p>
        </div>

        <Link href="/admin/notices/new">
          <Button icon={<Plus className="h-4 w-4" />}>Create Notice</Button>
        </Link>
      </div>

      <Card>
        <div className="grid gap-3 md:grid-cols-[1fr_220px_auto]">
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or content"
            icon={<Search className="h-4 w-4" />}
          />

          <select
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as NoticeStatus | '');
              setPage(1);
            }}
          >
            <option value="">All status</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>

          <Button
            variant="outline"
            onClick={() => {
              setSearch(searchInput.trim());
              setPage(1);
            }}
          >
            Search
          </Button>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-14">
          <Spinner size="lg" />
        </div>
      ) : data && data.data.length > 0 ? (
        <div className="space-y-4">
          {data.data.map((notice) => (
            <Card key={notice.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {notice.title}
                    </h3>
                    <Badge variant={priorityVariantMap[notice.priority]}>
                      {notice.priority.toUpperCase()}
                    </Badge>
                    <Badge variant={statusVariantMap[notice.status]}>
                      {notice.status.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="line-clamp-2 text-sm text-gray-700 dark:text-gray-300">
                    {notice.content}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                    <span>Author: {notice.author_email}</span>
                    <span>Reads: {notice.read_count}</span>
                    <span>Read Rate: {Number(notice.read_rate).toFixed(2)}%</span>
                    <span>
                      Published:{' '}
                      {notice.published_at
                        ? new Date(notice.published_at).toLocaleString()
                        : 'Not published'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={`/admin/notices/${notice.id}/edit`}>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </Link>

                  {notice.status !== 'published' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handlePublishNow(notice.id)}
                      isLoading={publishMutation.isPending}
                    >
                      Publish Now
                    </Button>
                  )}

                  <Button
                    variant="warning"
                    size="sm"
                    icon={<CalendarClock className="h-4 w-4" />}
                    onClick={() => {
                      setScheduleNoticeId(notice.id);
                      setScheduleAt('');
                    }}
                  >
                    Schedule
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    icon={<BarChart3 className="h-4 w-4" />}
                    onClick={() => setAnalyticsNoticeId(notice.id)}
                  >
                    Analytics
                  </Button>

                  <Button
                    variant="danger"
                    size="sm"
                    icon={<Trash2 className="h-4 w-4" />}
                    onClick={() => setDeleteId(notice.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
            No notices found.
          </div>
        </Card>
      )}

      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={!data.meta.hasPrev}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {data.meta.page} of {data.meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!data.meta.hasNext}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Modal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Delete Notice"
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} isLoading={deleteMutation.isPending}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Are you sure you want to delete this notice? This action cannot be undone.
        </p>
      </Modal>

      <Modal
        isOpen={scheduleNoticeId !== null}
        onClose={() => {
          setScheduleNoticeId(null);
          setScheduleAt('');
        }}
        title="Schedule Notice"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setScheduleNoticeId(null);
                setScheduleAt('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="warning"
              onClick={handleSchedule}
              isLoading={publishMutation.isPending}
              disabled={!scheduleAt}
            >
              Schedule
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Pick a future date/time to automatically publish this notice.
          </p>
          <input
            type="datetime-local"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            value={scheduleAt}
            onChange={(e) => setScheduleAt(e.target.value)}
          />
        </div>
      </Modal>

      <Modal
        isOpen={analyticsNoticeId !== null}
        onClose={() => setAnalyticsNoticeId(null)}
        title="Notice Read Analytics"
      >
        {selectedAnalytics ? (
          <div className="space-y-3 text-sm">
            <p className="font-medium text-gray-900 dark:text-white">{selectedAnalytics.title}</p>
            <div className="grid gap-2 md:grid-cols-2">
              <Card padding="sm">
                <p className="text-gray-500 dark:text-gray-400">Views</p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedAnalytics.views_count}
                </p>
              </Card>
              <Card padding="sm">
                <p className="text-gray-500 dark:text-gray-400">Read Count</p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedAnalytics.read_count}
                </p>
              </Card>
              <Card padding="sm">
                <p className="text-gray-500 dark:text-gray-400">Targeted Users</p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {selectedAnalytics.target_count}
                </p>
              </Card>
              <Card padding="sm">
                <p className="text-gray-500 dark:text-gray-400">Read Rate</p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {Number(selectedAnalytics.read_rate).toFixed(2)}%
                </p>
              </Card>
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600 dark:text-gray-400">Analytics not available.</p>
        )}
      </Modal>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useMarkNoticeAsRead, useNotices } from '@/hooks/useNotices';
import type { Notice, NoticeReadStatus } from '@/types/notice.types';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';

const priorityVariantMap: Record<Notice['priority'], 'gray' | 'warning' | 'danger'> = {
  normal: 'gray',
  important: 'warning',
  urgent: 'danger',
};

export default function NoticesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [readStatus, setReadStatus] = useState<NoticeReadStatus>('all');
  const [expandedNoticeId, setExpandedNoticeId] = useState<string | null>(null);

  const { data, isLoading } = useNotices({ page, limit: 10, search, read_status: readStatus });
  const markAsReadMutation = useMarkNoticeAsRead();

  const handleToggleExpand = (notice: Notice) => {
    const isOpening = expandedNoticeId !== notice.id;
    setExpandedNoticeId(isOpening ? notice.id : null);

    if (isOpening && !notice.is_read) {
      markAsReadMutation.mutate(notice.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notices</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Stay updated with important announcements and platform updates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="info">Unread: {data?.unread_count ?? 0}</Badge>
        </div>
      </div>

      <Card>
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-2">
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search notices by title or content"
              icon={<Search className="h-4 w-4" />}
            />
            <Button
              variant="outline"
              onClick={() => {
                setPage(1);
                setSearch(searchInput.trim());
              }}
            >
              Search
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'unread', 'read'] as const).map((status) => (
              <Button
                key={status}
                variant={readStatus === status ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setReadStatus(status);
                  setPage(1);
                }}
              >
                {status[0].toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-14">
          <Spinner size="lg" />
        </div>
      ) : data && data.data.length > 0 ? (
        <div className="space-y-4">
          {data.data.map((notice) => {
            const isExpanded = expandedNoticeId === notice.id;
            return (
              <Card key={notice.id}>
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => handleToggleExpand(notice)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {notice.title}
                        </h3>
                        {!notice.is_read && <span className="h-2 w-2 rounded-full bg-blue-500" />}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <Badge variant={priorityVariantMap[notice.priority]}>
                          {notice.priority.toUpperCase()}
                        </Badge>
                        <span>
                          {notice.published_at
                            ? new Date(notice.published_at).toLocaleString()
                            : 'Not published'}
                        </span>
                        {notice.is_read && notice.read_at && (
                          <span>• Read {new Date(notice.read_at).toLocaleString()}</span>
                        )}
                      </div>
                    </div>

                    <div className="text-gray-500 dark:text-gray-400">
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-4 space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                    <div
                      className="prose prose-sm max-w-none dark:prose-invert"
                      dangerouslySetInnerHTML={{ __html: notice.content }}
                    />
                    {notice.attachment_url && (
                      <a
                        href={notice.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        Open Attachment
                      </a>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
            No notices found for this filter.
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
    </div>
  );
}

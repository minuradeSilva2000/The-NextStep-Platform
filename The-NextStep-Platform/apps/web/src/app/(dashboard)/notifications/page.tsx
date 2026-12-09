'use client';

import { Bell, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import {
  useMarkAllNotificationsAsRead,
  useMarkNotificationAsRead,
  useNotificationStream,
  useNotifications,
} from '@/hooks/useNotifications';

const getTypeVariant = (type: string) => {
  if (type.includes('payment')) return 'success' as const;
  if (type.includes('rejected')) return 'danger' as const;
  if (type.includes('approved')) return 'success' as const;
  return 'info' as const;
};

export default function NotificationsPage() {
  const { data, isLoading } = useNotifications({ page: 1, limit: 25, status: 'all' });
  const markOne = useMarkNotificationAsRead();
  const markAll = useMarkAllNotificationsAsRead();

  useNotificationStream(true);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Stay updated with approvals, application changes, and payment activity.
          </p>
        </div>
        <Button
          variant="outline"
          icon={<CheckCheck className="h-4 w-4" />}
          onClick={() => markAll.mutate()}
          isLoading={markAll.isPending}
        >
          Mark all as read
        </Button>
      </div>

      <Card>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : data?.data.length ? (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {data.data.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {!item.is_read ? (
                    <span className="mt-2 h-2.5 w-2.5 rounded-full bg-blue-500" />
                  ) : (
                    <span className="mt-2 h-2.5 w-2.5 rounded-full bg-gray-300 dark:bg-gray-600" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-white">{item.title}</p>
                      <Badge variant={getTypeVariant(item.type)}>
                        {item.type.replaceAll('_', ' ')}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{item.message}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>

                {!item.is_read && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markOne.mutate(item.id)}
                    isLoading={markOne.isPending}
                  >
                    Mark read
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-14 text-center">
            <Bell className="mx-auto mb-3 h-12 w-12 text-gray-400" />
            <p className="text-sm text-gray-500 dark:text-gray-400">No notifications yet.</p>
          </div>
        )}
      </Card>
    </div>
  );
}

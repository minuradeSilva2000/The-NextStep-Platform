'use client';

import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { useAdminUserDetail } from '@/hooks/useUsers';

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;
  const { data, isLoading } = useAdminUserDetail(userId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card>
        <p className="text-sm text-gray-600 dark:text-gray-400">User not found.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Detail</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Primary user information only.
        </p>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Name</p>
            <p className="font-medium">{data.display_name || '-'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Email</p>
            <p className="font-medium">{data.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Role</p>
            <Badge variant="info">{data.role}</Badge>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Campus</p>
            <p>{data.campus || '-'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Status</p>
            <Badge
              variant={
                data.status === 'active'
                  ? 'success'
                  : data.status === 'locked' || data.status === 'archived'
                    ? 'danger'
                    : 'warning'
              }
            >
              {data.status.replace('_', ' ')}
            </Badge>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Email Verified</p>
            <p>{data.email_verified ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Company Verified</p>
            <p>{data.role === 'company' ? (data.is_verified ? 'Yes' : 'No') : '-'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Created</p>
            <p>{new Date(data.created_at).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500">Last Login</p>
            <p>{data.last_login_at ? new Date(data.last_login_at).toLocaleString() : '-'}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

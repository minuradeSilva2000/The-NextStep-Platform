'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Table } from '@/components/ui/Table';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Download, Eye, Lock, Archive, UserCheck, Users, Search, RotateCcw } from 'lucide-react';
import { useAdminUsers, useActivateUser, useLockUser, useArchiveUser } from '@/hooks/useUsers';
import { exportUsersCsv } from '@/services/users.service';
import type { UserRole, UserStatus } from '@/types/user.types';

const ROLE_OPTIONS: UserRole[] = ['student', 'company', 'consultant', 'admin'];
const STATUS_OPTIONS: UserStatus[] = [
  'active',
  'inactive',
  'locked',
  'archived',
  'pending_verification',
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [page, setPage] = useState(1);

  const filters = useMemo(
    () => ({
      search: search || undefined,
      role: role || undefined,
      status: status || undefined,
      page,
      limit: 10,
    }),
    [search, role, status, page]
  );

  const { data, isLoading } = useAdminUsers(filters);
  const activateUserMutation = useActivateUser();
  const lockUserMutation = useLockUser();
  const archiveUserMutation = useArchiveUser();

  const handleExport = async () => {
    const blob = await exportUsersCsv();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-export-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-blue-200/60 dark:border-blue-900/50 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/20 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            User Management
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Manage all users, statuses, and account lifecycle actions.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant="info">Total: {data?.meta.total ?? 0}</Badge>
            <Badge variant="success">
              Active: {data?.data.filter((u) => u.status === 'active').length ?? 0}
            </Badge>
            <Badge variant="danger">
              Locked: {data?.data.filter((u) => u.status === 'locked').length ?? 0}
            </Badge>
          </div>
        </div>
        <Button variant="outline" onClick={handleExport} icon={<Download className="w-4 h-4" />}>
          Export CSV
        </Button>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            label="Search"
            placeholder="Email or name"
            icon={<Search className="w-4 h-4" />}
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Role
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500"
              value={role}
              onChange={(e) => {
                setPage(1);
                setRole((e.target.value || '') as UserRole | '');
              }}
            >
              <option value="">All roles</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 focus:ring-2 focus:ring-blue-500"
              value={status}
              onChange={(e) => {
                setPage(1);
                setStatus((e.target.value || '') as UserStatus | '');
              }}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button
              variant="ghost"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={() => {
                setPage(1);
                setSearch('');
                setRole('');
                setStatus('');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : (
          <Table
            data={data?.data || []}
            columns={[
              {
                key: 'display_name',
                header: 'User',
                render: (row) => (
                  <div>
                    <p className="font-medium">{row.display_name || '-'}</p>
                    <p className="text-xs text-gray-500">{row.email}</p>
                  </div>
                ),
              },
              {
                key: 'role',
                header: 'Role',
                render: (row) => <Badge variant="info">{row.role}</Badge>,
              },
              {
                key: 'campus',
                header: 'Campus',
                render: (row) => row.campus || '-',
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => {
                  const variant =
                    row.status === 'active'
                      ? 'success'
                      : row.status === 'locked' || row.status === 'archived'
                        ? 'danger'
                        : 'warning';
                  return <Badge variant={variant}>{row.status.replace('_', ' ')}</Badge>;
                },
              },
              {
                key: 'email_verified',
                header: 'Email',
                render: (row) => (
                  <Badge variant={row.email_verified ? 'success' : 'warning'}>
                    {row.email_verified ? 'Verified' : 'Not Verified'}
                  </Badge>
                ),
              },
              {
                key: 'created_at',
                header: 'Created',
                render: (row) => new Date(row.created_at).toLocaleDateString(),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <div className="flex gap-2">
                    <Link href={`/admin/users/${row.id}`}>
                      <Button size="sm" variant="outline" icon={<Eye className="w-4 h-4" />}>
                        View
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="success"
                      icon={<UserCheck className="w-4 h-4" />}
                      onClick={() => activateUserMutation.mutate(row.id)}
                      disabled={activateUserMutation.isPending}
                    >
                      Activate
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      icon={<Lock className="w-4 h-4" />}
                      onClick={() =>
                        lockUserMutation.mutate({ id: row.id, reason: 'Manual lock by admin' })
                      }
                      disabled={lockUserMutation.isPending}
                    >
                      Lock
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<Archive className="w-4 h-4" />}
                      onClick={() => archiveUserMutation.mutate(row.id)}
                      disabled={archiveUserMutation.isPending}
                    >
                      Archive
                    </Button>
                  </div>
                ),
              },
            ]}
            emptyMessage="No users found for selected filters"
          />
        )}

        {data && data.meta.totalPages > 1 && (
          <div className="flex justify-end gap-2 mt-4">
            <Button
              size="sm"
              variant="outline"
              disabled={!data.meta.hasPrev}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="px-3 py-2 text-sm">
              Page {data.meta.page} of {data.meta.totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={!data.meta.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

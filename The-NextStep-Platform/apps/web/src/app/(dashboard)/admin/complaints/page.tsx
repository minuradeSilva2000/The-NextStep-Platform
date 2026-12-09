'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminComplaints } from '@/hooks/useComplaints';
import { useAuthStore } from '@/stores/authStore';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  SelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table';
import Link from 'next/link';
import { format } from 'date-fns';
import { Eye } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminComplaintsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');

  const { complaints, isLoading, total, refetch } = useAdminComplaints(isAdmin, {
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
  });

  useEffect(() => {
    if (user && !isAdmin) {
      router.replace('/complaints');
    }
  }, [user, isAdmin, router]);

  if (user && !isAdmin) {
    return null;
  }

  const statusConfig: Record<string, { color: string; label: string }> = {
    open: { color: 'bg-blue-100 text-blue-800', label: 'Open' },
    assigned: { color: 'bg-yellow-100 text-yellow-800', label: 'Assigned' },
    in_progress: {
      color: 'bg-purple-100 text-purple-800',
      label: 'In Progress',
    },
    resolved: { color: 'bg-green-100 text-green-800', label: 'Resolved' },
    closed: { color: 'bg-gray-100 text-gray-800', label: 'Closed' },
  };

  const priorityConfig: Record<string, string> = {
    low: 'text-blue-600',
    medium: 'text-yellow-600',
    high: 'text-orange-600',
    critical: 'text-red-600',
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Complaint Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Review and manage all submitted complaints
          </p>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <SelectRoot value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </SelectRoot>

            <SelectRoot value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </SelectRoot>

            <Button variant="outline" onClick={() => isAdmin && refetch()} disabled={!isAdmin}>
              Refresh
            </Button>
          </div>
        </Card>

        {/* Table */}
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tracking ID</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={7}>
                        <Skeleton className="h-10" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : complaints.length > 0 ? (
                  complaints.map((complaint) => {
                    const status = statusConfig[complaint.status] || statusConfig.open;
                    const priorityColor =
                      priorityConfig[complaint.priority] || priorityConfig.medium;

                    return (
                      <TableRow key={complaint.id}>
                        <TableCell className="font-mono text-sm">{complaint.tracking_id}</TableCell>
                        <TableCell className="max-w-xs truncate">{complaint.subject}</TableCell>
                        <TableCell>
                          <Badge variant="gray">{complaint.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className={`font-semibold ${priorityColor}`}>
                            {complaint.priority.charAt(0).toUpperCase() +
                              complaint.priority.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={status.color}>{status.label}</Badge>
                        </TableCell>
                        <TableCell>
                          {format(new Date(complaint.created_at), 'MMM dd, yyyy')}
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href={`/admin/complaints/${complaint.tracking_id}`}>
                            <Button size="sm" variant="outline">
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <p className="text-gray-600 dark:text-gray-400">No complaints found</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Info */}
          {complaints.length > 0 && (
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Showing {complaints.length} of {total} complaints
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

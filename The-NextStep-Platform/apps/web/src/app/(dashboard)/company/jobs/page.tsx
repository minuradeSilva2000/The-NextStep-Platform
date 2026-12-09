'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCompanyJobs, useCloseJob } from '@/hooks/useJobs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import {
  Plus,
  Edit,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Users,
} from 'lucide-react';
import type { Job } from '@/types/job.types';

export default function CompanyJobsPage() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [closeJobId, setCloseJobId] = useState<string | null>(null);

  const { data, isLoading } = useCompanyJobs(statusFilter, page);
  const closeJobMutation = useCloseJob();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'draft':
        return 'gray';
      case 'pending_approval':
        return 'warning';
      case 'closed':
        return 'gray';
      case 'rejected':
        return 'danger';
      default:
        return 'gray';
    }
  };

  const handleCloseJob = () => {
    if (closeJobId) {
      closeJobMutation.mutate(closeJobId, {
        onSuccess: () => setCloseJobId(null),
      });
    }
  };

  const canEdit = (job: Job) => {
    return job.status === 'draft' || job.status === 'rejected';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Job Posts</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Manage your job postings and track applications
          </p>
        </div>
        <Link href="/company/jobs/new">
          <Button variant="primary" icon={<Plus className="w-4 h-4" />}>
            Post New Job
          </Button>
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
        {[
          { label: 'All', value: undefined },
          { label: 'Active', value: 'active' },
          { label: 'Pending Approval', value: 'pending_approval' },
          { label: 'Draft', value: 'draft' },
          { label: 'Closed', value: 'closed' },
          { label: 'Rejected', value: 'rejected' },
        ].map((tab) => (
          <button
            key={tab.label}
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              statusFilter === tab.value
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Jobs Table */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : data && data.data.length > 0 ? (
        <>
          <div className="space-y-4">
            {data.data.map((job) => (
              <Card key={job.id}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {job.title}
                        </h3>
                        <div className="flex items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <Badge variant={getStatusColor(job.status)}>
                            {job.status.replace('_', ' ')}
                          </Badge>
                          {job.job_type && <span>• {job.job_type}</span>}
                          {job.location && <span>• {job.location}</span>}
                          <span>• {job.applications_count || 0} applications</span>
                        </div>
                        {job.rejection_reason && (
                          <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                            <p className="text-sm text-red-800 dark:text-red-200">
                              <strong>Rejection reason:</strong> {job.rejection_reason}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {job.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-4">
                    <Link href={`/jobs/${job.id}`} target="_blank">
                      <Button variant="outline" size="sm" icon={<Eye className="w-4 h-4" />}>
                        View
                      </Button>
                    </Link>
                    <Link href={`/company/jobs/${job.id}/applicants`}>
                      <Button variant="outline" size="sm" icon={<Users className="w-4 h-4" />}>
                        Applicants
                      </Button>
                    </Link>
                    <Link href={`/company/jobs/${job.id}/quiz`}>
                      <Button
                        variant={job.has_quiz ? 'primary' : 'outline'}
                        size="sm"
                        icon={<ClipboardList className="w-4 h-4" />}
                      >
                        {job.has_quiz ? 'Manage Quiz' : 'Create Quiz'}
                      </Button>
                    </Link>
                    {canEdit(job) && (
                      <Link href={`/company/jobs/${job.id}/edit`}>
                        <Button variant="outline" size="sm" icon={<Edit className="w-4 h-4" />}>
                          Edit
                        </Button>
                      </Link>
                    )}
                    {job.status === 'active' && (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<XCircle className="w-4 h-4" />}
                        onClick={() => setCloseJobId(job.id)}
                      >
                        Close
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          {data.meta.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p - 1)}
                disabled={!data.meta.hasPrev}
                icon={<ChevronLeft className="w-4 h-4" />}
              >
                Previous
              </Button>
              <span className="px-4 py-2 text-sm">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={!data.meta.hasNext}
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <Card>
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {statusFilter ? `No ${statusFilter} jobs found` : "You haven't posted any jobs yet"}
            </p>
            <Link href="/company/jobs/new">
              <Button variant="primary">Post Your First Job</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Close Job Modal */}
      <Modal isOpen={closeJobId !== null} onClose={() => setCloseJobId(null)} title="Close Job">
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to close this job? You won't receive any more applications.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setCloseJobId(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleCloseJob} disabled={closeJobMutation.isPending}>
              {closeJobMutation.isPending ? 'Closing...' : 'Close Job'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

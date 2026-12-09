'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useJobApplicants, useUpdateApplicationStatus } from '@/hooks/useApplications';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { CVPreviewDrawer } from '@/components/applications/CVPreviewDrawer';
import { ConfirmModal } from '@/components/ui/Modal';
import {
  ArrowLeft,
  FileText,
  Mail,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  UserCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import type { ApplicationStatus } from '@/types/application.types';

export default function JobApplicantsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: jobId } = use(params);
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [page, setPage] = useState(1);
  const [selectedCV, setSelectedCV] = useState<{ url: string; name: string } | null>(null);
  const [statusUpdateModal, setStatusUpdateModal] = useState<{
    applicationId: string;
    newStatus: ApplicationStatus;
    applicantName: string;
  } | null>(null);

  const { data, isLoading } = useJobApplicants(jobId, statusFilter, page);
  const updateStatusMutation = useUpdateApplicationStatus();

  const statusOptions = [
    { label: 'All', value: undefined },
    { label: 'Submitted', value: 'submitted' },
    { label: 'Quiz Pending', value: 'quiz_pending' },
    { label: 'Quiz Completed', value: 'quiz_completed' },
    { label: 'Shortlisted', value: 'shortlisted' },
    { label: 'Interview', value: 'interview' },
    { label: 'Hired', value: 'hired' },
    { label: 'Rejected', value: 'rejected' },
  ];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'gray'> = {
      submitted: 'warning',
      quiz_pending: 'info',
      quiz_completed: 'info',
      shortlisted: 'info',
      interview: 'info',
      hired: 'success',
      rejected: 'danger',
    };
    return variants[status] || 'gray';
  };

  const handleStatusUpdate = () => {
    if (statusUpdateModal) {
      updateStatusMutation.mutate(
        {
          id: statusUpdateModal.applicationId,
          input: { status: statusUpdateModal.newStatus },
        },
        {
          onSuccess: () => setStatusUpdateModal(null),
        }
      );
    }
  };

  const StatusButton = ({ applicationId, currentStatus, newStatus, label, icon, variant }: any) => (
    <Button
      variant={variant}
      size="sm"
      icon={icon}
      disabled={currentStatus === newStatus}
      onClick={() =>
        setStatusUpdateModal({
          applicationId,
          newStatus,
          applicantName:
            data?.data.find((app) => app.id === applicationId)?.student_name || 'Applicant',
        })
      }
    >
      {label}
    </Button>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/company/jobs">
            <Button variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              Back to Jobs
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">Job Applicants</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Review and manage applications for this position
          </p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {statusOptions.map((tab) => (
          <button
            key={tab.label}
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
              statusFilter === tab.value
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Applicants List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : data && data.data.length > 0 ? (
        <>
          <div className="space-y-4">
            {data.data.map((application) => (
              <Card key={application.id}>
                <div className="flex items-start gap-4">
                  {/* Applicant Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {application.student_name}
                        </h3>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Mail className="w-4 h-4" />
                            <span>{application.student_email}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>
                              Applied{' '}
                              {new Date(
                                application.applied_at || application.created_at || ''
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <Badge variant={getStatusBadge(application.status)}>
                        {application.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    {/* Cover Letter Preview */}
                    {application.cover_letter && (
                      <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                          {application.cover_letter}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<FileText className="w-4 h-4" />}
                        onClick={() =>
                          setSelectedCV({
                            url: application.cv_url || '',
                            name: application.student_name || 'Unknown Applicant',
                          })
                        }
                      >
                        View CV
                      </Button>

                      {application.status === 'submitted' && (
                        <StatusButton
                          applicationId={application.id}
                          currentStatus={application.status}
                          newStatus="shortlisted"
                          label="Shortlist"
                          icon={<UserCheck className="w-4 h-4" />}
                          variant="primary"
                        />
                      )}

                      {(application.status === 'submitted' ||
                        application.status === 'quiz_completed' ||
                        application.status === 'shortlisted') && (
                        <StatusButton
                          applicationId={application.id}
                          currentStatus={application.status}
                          newStatus="interview"
                          label="Schedule Interview"
                          icon={<Calendar className="w-4 h-4" />}
                          variant="primary"
                        />
                      )}

                      {(application.status === 'interview' ||
                        application.status === 'shortlisted') && (
                        <StatusButton
                          applicationId={application.id}
                          currentStatus={application.status}
                          newStatus="hired"
                          label="Hire"
                          icon={<CheckCircle className="w-4 h-4" />}
                          variant="primary"
                        />
                      )}

                      {application.status !== 'rejected' && application.status !== 'hired' && (
                        <StatusButton
                          applicationId={application.id}
                          currentStatus={application.status}
                          newStatus="rejected"
                          label="Reject"
                          icon={<XCircle className="w-4 h-4" />}
                          variant="danger"
                        />
                      )}
                    </div>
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
            <p className="text-gray-500 dark:text-gray-400">
              {statusFilter ? `No ${statusFilter} applications found` : 'No applications yet'}
            </p>
          </div>
        </Card>
      )}

      {/* CV Preview Drawer */}
      <CVPreviewDrawer
        isOpen={!!selectedCV}
        onClose={() => setSelectedCV(null)}
        cvUrl={selectedCV?.url}
        applicantName={selectedCV?.name}
      />

      {/* Status Update Confirmation Modal */}
      <ConfirmModal
        isOpen={!!statusUpdateModal}
        onClose={() => setStatusUpdateModal(null)}
        onConfirm={handleStatusUpdate}
        title="Update Application Status"
        message={`Are you sure you want to update ${statusUpdateModal?.applicantName}'s application to "${statusUpdateModal?.newStatus.replace('_', ' ')}"?`}
        confirmText="Update Status"
        variant="primary"
        isLoading={updateStatusMutation.isPending}
      />
    </div>
  );
}

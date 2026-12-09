'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePendingJobs, useApproveJob, useRejectJob } from '@/hooks/useJobs';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { CheckCircle, XCircle, Eye, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';
import type { Job } from '@/types/job.types';

export default function AdminPendingJobsPage() {
  const [page, setPage] = useState(1);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [approveJobId, setApproveJobId] = useState<string | null>(null);
  const [rejectJobId, setRejectJobId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const { data, isLoading } = usePendingJobs(page);
  const approveJobMutation = useApproveJob();
  const rejectJobMutation = useRejectJob();

  const handleApprove = () => {
    if (approveJobId) {
      approveJobMutation.mutate(approveJobId, {
        onSuccess: () => setApproveJobId(null),
      });
    }
  };

  const handleReject = () => {
    if (rejectJobId && rejectionReason.trim()) {
      rejectJobMutation.mutate(
        { id: rejectJobId, reason: rejectionReason },
        {
          onSuccess: () => {
            setRejectJobId(null);
            setRejectionReason('');
          },
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pending Job Approvals</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Review and approve job postings from companies
        </p>
      </div>

      {/* Jobs List */}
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
                    <div className="flex items-center gap-3 mb-2">
                      {job.logo_url && (
                        <div className="w-12 h-12 flex-shrink-0 rounded overflow-hidden bg-gray-100 border">
                          <img
                            src={job.logo_url}
                            alt={job.company_name || ''}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {job.title}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Building2 className="w-4 h-4" />
                          <span>{job.company_name}</span>
                          {job.is_verified && (
                            <span title="Verified Company">
                              <CheckCircle className="w-4 h-4 text-blue-500" />
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2 text-sm text-gray-600 dark:text-gray-400">
                      {job.job_type && <Badge variant="info">{job.job_type}</Badge>}
                      {job.location && <span>• {job.location}</span>}
                      {job.experience_level && <span>• {job.experience_level}</span>}
                      <span>• Posted {new Date(job.created_at).toLocaleDateString()}</span>
                    </div>

                    <p className="mt-3 text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                      {job.description}
                    </p>

                    {job.skills_required && job.skills_required.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {job.skills_required.slice(0, 5).map((skill) => (
                          <Badge key={skill} variant="gray">
                            {skill}
                          </Badge>
                        ))}
                        {job.skills_required.length > 5 && (
                          <span className="text-xs text-gray-500">
                            +{job.skills_required.length - 5} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Eye className="w-4 h-4" />}
                      onClick={() => setSelectedJob(job)}
                    >
                      Preview
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      icon={<CheckCircle className="w-4 h-4" />}
                      onClick={() => setApproveJobId(job.id)}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={<XCircle className="w-4 h-4" />}
                      onClick={() => setRejectJobId(job.id)}
                    >
                      Reject
                    </Button>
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
            <p className="text-gray-500 dark:text-gray-400">No jobs pending approval</p>
          </div>
        </Card>
      )}

      {/* Job Preview Modal */}
      <Modal isOpen={selectedJob !== null} onClose={() => setSelectedJob(null)} title="Job Preview">
        {selectedJob && (
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div>
              <h3 className="font-semibold text-lg">{selectedJob.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{selectedJob.company_name}</p>
            </div>

            <div>
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {selectedJob.description}
              </p>
            </div>

            {selectedJob.requirements && (
              <div>
                <h4 className="font-medium mb-2">Requirements</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedJob.requirements}
                </p>
              </div>
            )}

            {selectedJob.responsibilities && (
              <div>
                <h4 className="font-medium mb-2">Responsibilities</h4>
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {selectedJob.responsibilities}
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t">
              <Link href={`/jobs/${selectedJob.id}`} target="_blank" className="flex-1">
                <Button variant="outline" className="w-full">
                  View Full Page
                </Button>
              </Link>
              <Button
                variant="success"
                className="flex-1"
                onClick={() => {
                  setApproveJobId(selectedJob.id);
                  setSelectedJob(null);
                }}
              >
                Approve
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={() => {
                  setRejectJobId(selectedJob.id);
                  setSelectedJob(null);
                }}
              >
                Reject
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Approve Confirmation Modal */}
      <Modal
        isOpen={approveJobId !== null}
        onClose={() => setApproveJobId(null)}
        title="Approve Job"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Are you sure you want to approve this job posting? It will become visible to all
            students.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setApproveJobId(null)}>
              Cancel
            </Button>
            <Button
              variant="success"
              onClick={handleApprove}
              disabled={approveJobMutation.isPending}
            >
              {approveJobMutation.isPending ? 'Approving...' : 'Approve Job'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={rejectJobId !== null}
        onClose={() => {
          setRejectJobId(null);
          setRejectionReason('');
        }}
        title="Reject Job"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-400">
            Please provide a reason for rejecting this job posting:
          </p>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[100px]"
            placeholder="e.g., Job description is too vague, missing required information..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setRejectJobId(null);
                setRejectionReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleReject}
              disabled={!rejectionReason.trim() || rejectJobMutation.isPending}
            >
              {rejectJobMutation.isPending ? 'Rejecting...' : 'Reject Job'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

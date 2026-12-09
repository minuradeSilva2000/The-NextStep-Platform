'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMyApplications } from '@/hooks/useApplications';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { Briefcase, Building2, MapPin, Clock, ChevronRight } from 'lucide-react';
import type { ApplicationStatus } from '@/types/application.types';

export default function StudentApplicationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useMyApplications(page);

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status) {
      case 'submitted':
        return 'info';
      case 'quiz_pending':
        return 'warning';
      case 'quiz_completed':
        return 'info';
      case 'shortlisted':
        return 'primary';
      case 'interview':
        return 'info';
      case 'hired':
        return 'success';
      case 'rejected':
        return 'danger';
      default:
        return 'gray';
    }
  };

  const getStatusSteps = (currentStatus: ApplicationStatus) => {
    const allSteps = ['submitted', 'quiz_completed', 'shortlisted', 'interview', 'hired'];
    const currentIndex = allSteps.indexOf(currentStatus);
    return allSteps.map((step, index) => ({
      label: step.replace('_', ' '),
      completed: index <= currentIndex,
      current: step === currentStatus,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Applications</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Track your job applications and their status
        </p>
      </div>

      {/* Applications List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : data && data.data.length > 0 ? (
        <div className="space-y-4">
          {data.data.map((application) => (
            <Card key={application.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    {application.company_logo && (
                      <div className="w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 border">
                        <img
                          src={application.company_logo}
                          alt={application.company_name || ''}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {application.job_title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          <span>{application.company_name}</span>
                        </div>
                        {application.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            <span>{application.location}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-3">
                        <Badge variant={getStatusColor(application.status)}>
                          {application.status.replace('_', ' ')}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>
                            Applied {new Date(application.applied_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      {/* Progress Timeline */}
                      {application.status !== 'rejected' && (
                        <div className="mt-4 flex items-center gap-2">
                          {getStatusSteps(application.status).map((step, idx) => (
                            <div key={idx} className="flex items-center flex-1">
                              <div
                                className={`flex-1 h-2 rounded ${
                                  step.completed ? 'bg-blue-500' : 'bg-gray-200 dark:bg-gray-700'
                                }`}
                              />
                              {idx < getStatusSteps(application.status).length - 1 && (
                                <div className="w-2" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <Link href={`/student/applications/${application.id}`}>
                  <Button variant="outline" size="sm" icon={<ChevronRight className="w-4 h-4" />}>
                    Details
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="text-center py-12">
            <Briefcase className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              You haven't applied to any jobs yet
            </p>
            <Link href="/jobs">
              <Button variant="primary">Browse Jobs</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {data && data.meta.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
            disabled={!data.meta.hasPrev}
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
          </Button>
        </div>
      )}
    </div>
  );
}

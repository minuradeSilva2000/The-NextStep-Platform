'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useJob } from '@/hooks/useJobs';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { ApplyModal } from '@/components/applications/ApplyModal';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building2,
  CheckCircle,
  Calendar,
  Users,
  FileText,
  CheckSquare,
  ClipboardCheck,
  ArrowLeft,
  ExternalLink,
} from 'lucide-react';

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: job, isLoading } = useJob(id);
  const { user, isAuthenticated } = useAuthStore();
  const [showApplyModal, setShowApplyModal] = useState(false);

  const canApply = isAuthenticated && user?.role === 'student';

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Job Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          The job you're looking for doesn't exist or has been removed.
        </p>
        <Link href="/jobs">
          <Button variant="primary">Browse All Jobs</Button>
        </Link>
      </div>
    );
  }

  const formatSalary = (min?: number, max?: number, currency = 'USD') => {
    if (!min && !max) return 'Not specified';

    // Normalize common currency codes
    const currencyMap: Record<string, string> = {
      LK: 'LKR', // Sri Lankan Rupee
      IN: 'INR', // Indian Rupee
      US: 'USD', // US Dollar
    };
    const normalizedCurrency = currencyMap[currency] || currency;

    try {
      const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: normalizedCurrency,
        minimumFractionDigits: 0,
      });
      if (min && max) return `${formatter.format(min)} - ${formatter.format(max)}`;
      if (min) return `From ${formatter.format(min)}`;
      if (max) return `Up to ${formatter.format(max)}`;
    } catch (error) {
      // Fallback to simple number formatting if currency is invalid
      const formatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0 });
      const formattedMin = min ? formatter.format(min) : '';
      const formattedMax = max ? formatter.format(max) : '';
      if (min && max) return `${currency} ${formattedMin} - ${formattedMax}`;
      if (min) return `From ${currency} ${formattedMin}`;
      if (max) return `Up to ${currency} ${formattedMax}`;
    }
    return 'Not specified';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not specified';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Back Button */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/jobs">
            <Button variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              Back to Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Job Poster Banner */}
      {job.poster_url && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="rounded-lg overflow-hidden shadow-lg">
            <img
              src={job.poster_url}
              alt={`${job.title} poster`}
              className="w-full h-64 object-cover"
            />
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <Card>
              <div className="flex items-start gap-4">
                {job.logo_url && (
                  <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 border">
                    <img
                      src={job.logo_url}
                      alt={job.company_name || ''}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{job.title}</h1>
                  {job.company_name && (
                    <div className="flex items-center gap-2 mt-2">
                      <Building2 className="w-5 h-5 text-gray-400" />
                      <span className="text-lg text-gray-700 dark:text-gray-300">
                        {job.company_name}
                      </span>
                      {job.is_verified && (
                        <span title="Verified Company">
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    {job.job_type && <Badge variant="info">{job.job_type}</Badge>}
                    {job.experience_level && (
                      <Badge variant="primary">{job.experience_level}</Badge>
                    )}
                    {job.location && (
                      <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span>{job.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Job Description
              </h2>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                  {job.description}
                </p>
              </div>
            </Card>

            {/* Responsibilities */}
            {job.responsibilities && (
              <Card>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5" />
                  Responsibilities
                </h2>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {job.responsibilities}
                  </p>
                </div>
              </Card>
            )}

            {/* Requirements */}
            {job.requirements && (
              <Card>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <ClipboardCheck className="w-5 h-5" />
                  Requirements
                </h2>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                    {job.requirements}
                  </p>
                </div>
              </Card>
            )}

            {/* Skills */}
            {job.skills_required && job.skills_required.length > 0 && (
              <Card>
                <h2 className="text-xl font-semibold mb-4">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills_required.map((skill) => (
                    <Badge key={skill} variant="gray">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Apply Card */}
            <Card>
              {canApply ? (
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={() => setShowApplyModal(true)}
                >
                  Apply Now
                </Button>
              ) : (
                <>
                  <Button variant="primary" size="lg" className="w-full mb-4" disabled>
                    Apply Now
                  </Button>
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                    {!isAuthenticated
                      ? 'You need to be logged in as a student to apply'
                      : user?.role !== 'student'
                        ? 'Only students can apply for jobs'
                        : 'Login to apply'}
                  </p>
                </>
              )}
            </Card>

            {/* Job Details */}
            <Card>
              <h3 className="font-semibold mb-4">Job Details</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <DollarSign className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Salary</p>
                    <p className="font-medium">
                      {formatSalary(job.salary_min, job.salary_max, job.currency)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Positions</p>
                    <p className="font-medium">
                      {job.positions_available}{' '}
                      {job.positions_available === 1 ? 'opening' : 'openings'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Deadline</p>
                    <p className="font-medium">{formatDate(job.application_deadline)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Posted</p>
                    <p className="font-medium">{formatDate(job.created_at)}</p>
                  </div>
                </div>
              </div>

              {/* Additional Requirements */}
              <div className="mt-4 pt-4 border-t space-y-2">
                {job.has_quiz && (
                  <div className="flex items-center gap-2 text-sm">
                    <CheckSquare className="w-4 h-4 text-blue-500" />
                    <span>Quiz required</span>
                  </div>
                )}
                {job.has_mock_exam && (
                  <div className="flex items-center gap-2 text-sm">
                    <ClipboardCheck className="w-4 h-4 text-blue-500" />
                    <span>Mock exam required</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Company Info */}
            {job.website && (
              <Card>
                <h3 className="font-semibold mb-4">Company</h3>
                <a
                  href={job.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 dark:text-blue-400"
                >
                  Visit website
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <ApplyModal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        jobId={id}
        jobTitle={job.title}
      />
    </div>
  );
}

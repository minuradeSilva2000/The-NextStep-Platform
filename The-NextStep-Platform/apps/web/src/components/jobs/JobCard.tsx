'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Job } from '@/types/job.types';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Briefcase, MapPin, DollarSign, Clock, Building2, CheckCircle, Heart } from 'lucide-react';

interface JobCardProps {
  job: Job;
  showCompany?: boolean;
  showStatus?: boolean;
  variant?: 'default' | 'compact';
}

export function JobCard({
  job,
  showCompany = true,
  showStatus = false,
  variant = 'default',
}: JobCardProps) {
  const [liked, setLiked] = useState(false);
  const formatSalary = (min?: number, max?: number, currency = 'USD') => {
    if (!min && !max) return null;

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
    return null;
  };

  const formatDeadline = (deadline?: string) => {
    if (!deadline) return null;
    const date = new Date(deadline);
    const now = new Date();
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Expired';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays <= 7) return `${diffDays} days left`;
    return date.toLocaleDateString();
  };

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

  const getJobTypeColor = (type?: string) => {
    switch (type) {
      case 'full-time':
        return 'info';
      case 'part-time':
        return 'primary';
      case 'internship':
        return 'success';
      case 'remote':
        return 'warning';
      case 'contract':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const deadline = formatDeadline(job.application_deadline);
  const isExpiringSoon =
    deadline && (deadline.includes('days left') || deadline === 'Today' || deadline === 'Tomorrow');
  const salary = formatSalary(job.salary_min, job.salary_max, job.currency);

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group h-full">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-start gap-4">
            {showCompany && job.logo_url && (
              <div className="w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 border">
                <img
                  src={job.logo_url}
                  alt={job.company_name || ''}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold group-hover:text-blue-600 transition-colors line-clamp-2">
                {job.title}
              </h3>
              {showCompany && job.company_name && (
                <div className="flex items-center gap-2 mt-1">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {job.company_name}
                  </span>
                  {job.is_verified && (
                    <CheckCircle className="w-4 h-4 text-blue-500" aria-label="Verified Company" />
                  )}
                </div>
              )}
            </div>
            {/* Like button */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setLiked((prev) => !prev);
              }}
              className="shrink-0 w-9 h-9 bg-white dark:bg-gray-800 rounded-full shadow-md border border-gray-100 dark:border-gray-700 flex items-center justify-center hover:shadow-lg hover:scale-110 transition-all duration-200"
              aria-label={liked ? 'Unlike job' : 'Like job'}
            >
              <Heart
                className={`w-4 h-4 transition-colors ${liked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
              />
            </button>

            {showStatus && (
              <Badge variant={getStatusColor(job.status)}>{job.status.replace('_', ' ')}</Badge>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 text-sm text-gray-600 dark:text-gray-400">
            {job.job_type && (
              <div className="flex items-center gap-1">
                <Briefcase className="w-4 h-4" />
                <Badge variant={getJobTypeColor(job.job_type)}>{job.job_type}</Badge>
              </div>
            )}
            {job.location && (
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" />
                <span>{job.location}</span>
              </div>
            )}
            {salary && (
              <div className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                <span>{salary}</span>
              </div>
            )}
          </div>

          {/* Description preview */}
          {variant === 'default' && (
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
              {job.description}
            </p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t">
            <div className="flex items-center gap-2 flex-wrap">
              {job.skills_required &&
                job.skills_required.slice(0, 3).map((skill) => (
                  <Badge key={skill} variant="gray">
                    {skill}
                  </Badge>
                ))}
              {job.skills_required && job.skills_required.length > 3 && (
                <span className="text-xs text-gray-500">
                  +{job.skills_required.length - 3} more
                </span>
              )}
            </div>

            {deadline && (
              <div
                className={`flex items-center gap-1 text-sm ${isExpiringSoon ? 'text-red-600 font-medium' : 'text-gray-500'}`}
              >
                <Clock className="w-4 h-4" />
                <span>{deadline}</span>
              </div>
            )}
          </div>

          {/* Additional info for company/admin views */}
          {showStatus && job.applications_count !== undefined && (
            <div className="mt-2 pt-2 border-t">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {job.applications_count}{' '}
                {job.applications_count === 1 ? 'application' : 'applications'}
              </span>
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}

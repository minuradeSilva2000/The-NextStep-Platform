'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useJobs } from '@/hooks/useJobs';
import { JobCard } from '@/components/jobs/JobCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Search, Filter, Grid, List, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import type { JobFilters } from '@/types/job.types';

export default function JobsPage() {
  const [filters, setFilters] = useState<JobFilters>({
    page: 1,
    limit: 12,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { data, isLoading } = useJobs(filters);

  const handleSearch = () => {
    setFilters((prev) => ({ ...prev, search: searchTerm, page: 1 }));
  };

  const handleFilterChange = (key: keyof JobFilters, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <div className="mb-4">
            <Link href="/">
              <Button variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
                Back to Home
              </Button>
            </Link>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Find Your Next Opportunity
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Discover thousands of job opportunities from verified companies
          </p>

          {/* Search Bar */}
          <div className="mt-6 flex gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Search job titles, companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                icon={<Search className="w-5 h-5" />}
              />
              <Button onClick={handleSearch}>Search</Button>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              icon={<Filter className="w-5 h-5" />}
            >
              Filters
            </Button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select
                label="Job Type"
                value={filters.job_type || ''}
                onChange={(e) => handleFilterChange('job_type', e.target.value || undefined)}
                options={[
                  { value: '', label: 'All Types' },
                  { value: 'full-time', label: 'Full Time' },
                  { value: 'part-time', label: 'Part Time' },
                  { value: 'internship', label: 'Internship' },
                  { value: 'remote', label: 'Remote' },
                  { value: 'contract', label: 'Contract' },
                ]}
              />
              <Select
                label="Experience Level"
                value={filters.experience_level || ''}
                onChange={(e) =>
                  handleFilterChange('experience_level', e.target.value || undefined)
                }
                options={[
                  { value: '', label: 'All Levels' },
                  { value: 'entry', label: 'Entry Level' },
                  { value: 'mid', label: 'Mid Level' },
                  { value: 'senior', label: 'Senior Level' },
                ]}
              />
              <Input
                label="Location"
                placeholder="City, Country"
                value={filters.location || ''}
                onChange={(e) => handleFilterChange('location', e.target.value || undefined)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {data?.meta.total ? (
              <>
                Showing{' '}
                <span className="font-medium">{(data.meta.page - 1) * data.meta.limit + 1}</span> -
                <span className="font-medium">
                  {Math.min(data.meta.page * data.meta.limit, data.meta.total)}
                </span>{' '}
                of <span className="font-medium">{data.meta.total}</span> jobs
              </>
            ) : (
              'No jobs found'
            )}
          </p>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
              icon={<Grid className="w-4 h-4" />}
            >
              Grid
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
              icon={<List className="w-4 h-4" />}
            >
              List
            </Button>
          </div>
        </div>

        {/* Jobs Grid/List */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Spinner size="lg" />
          </div>
        ) : data && data.data.length > 0 ? (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'space-y-4'
            }
          >
            {data.data.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                variant={viewMode === 'list' ? 'default' : 'default'}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-500 dark:text-gray-400">No jobs found matching your criteria</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setFilters({ page: 1, limit: 12 });
                setSearchTerm('');
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Pagination */}
        {data && data.meta.totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(filters.page! - 1)}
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
              onClick={() => handlePageChange(filters.page! + 1)}
              disabled={!data.meta.hasNext}
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

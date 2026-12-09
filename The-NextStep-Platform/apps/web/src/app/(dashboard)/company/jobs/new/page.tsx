'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useCreateJob } from '@/hooks/useJobs';
import { uploadJobPoster } from '@/services/upload.service';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { ArrowLeft, Save, Send } from 'lucide-react';
import Link from 'next/link';
import type { CreateJobInput } from '@/types/job.types';

export default function NewJobPage() {
  const router = useRouter();
  const createJobMutation = useCreateJob();
  const [isDraft, setIsDraft] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CreateJobInput>({
    defaultValues: {
      currency: 'USD',
      positions_available: 1,
      has_quiz: false,
      has_mock_exam: false,
    },
  });

  const onSubmit = (data: CreateJobInput) => {
    const payload = {
      ...data,
      poster_url: posterUrl || undefined,
      status: isDraft ? ('draft' as const) : ('pending_approval' as const),
    };

    createJobMutation.mutate(payload, {
      onSuccess: () => {
        router.push('/company/jobs');
      },
    });
  };

  const skillsValue = watch('skills_required') || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/company/jobs">
          <Button variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post New Job</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Fill in the details to create a new job posting
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Job Poster Image */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Job Poster / Banner</h2>
          <ImageUpload
            value={posterUrl}
            onChange={setPosterUrl}
            onUpload={uploadJobPoster}
            label="Upload Job Poster"
            helperText="Recommended size: 1200x630px. This will be displayed on job listings and detail pages."
            aspectRatio="16/9"
          />
        </Card>

        {/* Basic Information */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          <div className="space-y-4">
            <Input
              label="Job Title *"
              placeholder="e.g. Senior Software Engineer"
              {...register('title', {
                required: 'Title is required',
                minLength: { value: 3, message: 'Minimum 3 characters' },
              })}
              error={errors.title?.message}
            />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Job Type"
                {...register('job_type')}
                options={[
                  { value: '', label: 'Select type' },
                  { value: 'full-time', label: 'Full Time' },
                  { value: 'part-time', label: 'Part Time' },
                  { value: 'internship', label: 'Internship' },
                  { value: 'remote', label: 'Remote' },
                  { value: 'contract', label: 'Contract' },
                ]}
              />

              <Select
                label="Experience Level"
                {...register('experience_level')}
                options={[
                  { value: '', label: 'Select level' },
                  { value: 'entry', label: 'Entry Level' },
                  { value: 'mid', label: 'Mid Level' },
                  { value: 'senior', label: 'Senior Level' },
                ]}
              />
            </div>

            <Input
              label="Location"
              placeholder="e.g. Colombo, Sri Lanka"
              {...register('location')}
            />

            <div className="grid grid-cols-3 gap-4">
              <Input
                label="Min Salary"
                type="number"
                placeholder="50000"
                {...register('salary_min', { valueAsNumber: true })}
              />
              <Input
                label="Max Salary"
                type="number"
                placeholder="80000"
                {...register('salary_max', { valueAsNumber: true })}
              />
              <Input label="Currency" placeholder="USD" {...register('currency')} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Application Deadline"
                type="date"
                {...register('application_deadline')}
              />
              <Input
                label="Positions Available"
                type="number"
                min="1"
                {...register('positions_available', { valueAsNumber: true })}
              />
            </div>
          </div>
        </Card>

        {/* Description */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Job Description *</h2>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[150px]"
            placeholder="Describe the role, company culture, and what makes this opportunity unique..."
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 10, message: 'Minimum 10 characters' },
            })}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </Card>

        {/* Responsibilities */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Key Responsibilities</h2>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[120px]"
            placeholder="• Develop and maintain web applications
• Collaborate with cross-functional teams
• Write clean, maintainable code"
            {...register('responsibilities')}
          />
        </Card>

        {/* Requirements */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Requirements & Qualifications</h2>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[120px]"
            placeholder="• Bachelor's degree in Computer Science or related field
• 3+ years of experience in software development
• Strong knowledge of React and Node.js"
            {...register('requirements')}
          />
        </Card>

        {/* Skills */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Required Skills</h2>
          <Input
            label="Add skills (comma separated)"
            placeholder="React, Node.js, TypeScript, PostgreSQL"
            onChange={(e) => {
              const skills = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              setValue('skills_required', skills);
            }}
          />
          {skillsValue.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {skillsValue.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </Card>

        {/* Assessment Options */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Assessment Requirements</h2>
          <div className="space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                {...register('has_quiz')}
              />
              <span className="text-sm">Require applicants to complete a quiz</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                {...register('has_mock_exam')}
              />
              <span className="text-sm">Require applicants to complete a mock exam</span>
            </label>
          </div>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-6 border-t">
          <Link href="/company/jobs">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            icon={<Save className="w-4 h-4" />}
            onClick={() => {
              setIsDraft(true);
              handleSubmit(onSubmit)();
            }}
            disabled={createJobMutation.isPending}
          >
            Save as Draft
          </Button>
          <Button
            type="submit"
            variant="primary"
            icon={<Send className="w-4 h-4" />}
            onClick={() => setIsDraft(false)}
            disabled={createJobMutation.isPending}
          >
            {createJobMutation.isPending ? 'Posting...' : 'Submit for Approval'}
          </Button>
        </div>
      </form>
    </div>
  );
}

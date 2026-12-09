'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { DeleteProfileSection } from '@/components/users/DeleteProfileSection';
import { uploadAvatar } from '@/services/upload.service';
import { useDeleteOwnProfile, useStudentProfile, useUpdateStudentProfile } from '@/hooks/useUsers';
import type { UpdateStudentProfileInput } from '@/types/user.types';

export default function StudentProfilePage() {
  const { data: profile, isLoading } = useStudentProfile();
  const updateMutation = useUpdateStudentProfile();
  const deleteMutation = useDeleteOwnProfile();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<UpdateStudentProfileInput>();

  useEffect(() => {
    if (profile) {
      reset({
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone || undefined,
        gender: profile.gender || undefined,
        date_of_birth: profile.date_of_birth || undefined,
        avatar_url: profile.avatar_url || undefined,
        bio: profile.bio || undefined,
        address: profile.address || undefined,
        city: profile.city || undefined,
        country: profile.country || undefined,
        university: profile.university || undefined,
        faculty: profile.faculty || undefined,
        degree: profile.degree || undefined,
        graduation_year: profile.graduation_year || undefined,
        gpa: profile.gpa || undefined,
        skills: profile.skills || [],
        linkedin_url: profile.linkedin_url || undefined,
        github_url: profile.github_url || undefined,
        portfolio_url: profile.portfolio_url || undefined,
      });
    }
  }, [profile, reset]);

  const skills = useWatch({ control, name: 'skills' }) || [];
  const skillsText = skills.join(', ');
  const avatarUrl = useWatch({ control, name: 'avatar_url' }) || '';

  const onSubmit = (payload: UpdateStudentProfileInput) => {
    updateMutation.mutate(payload);
  };

  const handleDeleteProfile = () => {
    deleteMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Student Profile</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Keep your profile up to date to improve matching and visibility.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <h2 className="text-lg font-semibold mb-4">Avatar</h2>
          <ImageUpload
            value={avatarUrl}
            onChange={(value) =>
              setValue('avatar_url', value || undefined, {
                shouldDirty: true,
              })
            }
            onUpload={uploadAvatar}
            label="Upload Avatar"
            helperText="Use a clear image. JPG/PNG up to 10MB."
            aspectRatio="square"
          />
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              {...register('first_name', { required: 'First name is required' })}
              error={errors.first_name?.message}
            />
            <Input
              label="Last Name"
              {...register('last_name', { required: 'Last name is required' })}
              error={errors.last_name?.message}
            />
            <Input label="Phone" {...register('phone')} />
            <Input label="Date of Birth" type="date" {...register('date_of_birth')} />
            <Input label="City" {...register('city')} />
            <Input label="Country" {...register('country')} />
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Bio
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[110px]"
              {...register('bio')}
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Education</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="University" {...register('university')} />
            <Input label="Faculty" {...register('faculty')} />
            <Input label="Degree" {...register('degree')} />
            <Input
              label="Graduation Year"
              type="number"
              {...register('graduation_year', {
                setValueAs: (value) => (value === '' ? undefined : Number(value)),
              })}
            />
            <Input
              label="GPA"
              type="number"
              step="0.01"
              {...register('gpa', {
                setValueAs: (value) => (value === '' ? undefined : Number(value)),
              })}
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Skills & Links</h2>
          <div className="space-y-4">
            <Input
              label="Skills (comma separated)"
              value={skillsText}
              onChange={(e) => {
                const parsed = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                setValue('skills', parsed, { shouldDirty: true });
              }}
            />
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
            <Input label="LinkedIn URL" {...register('linkedin_url')} />
            <Input label="GitHub URL" {...register('github_url')} />
            <Input label="Portfolio URL" {...register('portfolio_url')} />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={updateMutation.isPending}>
            Save Profile
          </Button>
        </div>
      </form>

      <DeleteProfileSection isDeleting={deleteMutation.isPending} onDelete={handleDeleteProfile} />
    </div>
  );
}

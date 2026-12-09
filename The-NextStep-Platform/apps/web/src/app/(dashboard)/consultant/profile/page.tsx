'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { DeleteProfileSection } from '@/components/users/DeleteProfileSection';
import { uploadAvatar } from '@/services/upload.service';
import {
  useConsultantProfile,
  useDeleteOwnProfile,
  useUpdateConsultantProfile,
} from '@/hooks/useUsers';
import type { UpdateConsultantProfileInput } from '@/types/user.types';

export default function ConsultantProfilePage() {
  const { data: profile, isLoading } = useConsultantProfile();
  const updateMutation = useUpdateConsultantProfile();
  const deleteMutation = useDeleteOwnProfile();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors },
  } = useForm<UpdateConsultantProfileInput>();

  useEffect(() => {
    if (profile) {
      reset({
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone || undefined,
        avatar_url: profile.avatar_url || undefined,
        bio: profile.bio || undefined,
        specializations: profile.specializations || [],
        qualifications: profile.qualifications || [],
        years_experience: profile.years_experience || undefined,
        hourly_rate: profile.hourly_rate || undefined,
        is_available: profile.is_available,
        linkedin_url: profile.linkedin_url || undefined,
      });
    }
  }, [profile, reset]);

  const avatarUrl = useWatch({ control, name: 'avatar_url' }) || '';
  const specializations = useWatch({ control, name: 'specializations' }) || [];
  const qualifications = useWatch({ control, name: 'qualifications' }) || [];

  const specializationsText = specializations.join(', ');
  const qualificationsText = qualifications.join(', ');

  const onSubmit = (payload: UpdateConsultantProfileInput) => {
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Consultant Profile</h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Showcase your expertise to attract more appointment bookings.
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
            helperText="Use a professional headshot."
            aspectRatio="square"
          />
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Profile Basics</h2>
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
            <Input label="LinkedIn URL" {...register('linkedin_url')} />
            <Input
              label="Years of Experience"
              type="number"
              {...register('years_experience', {
                setValueAs: (value) => (value === '' ? undefined : Number(value)),
              })}
            />
            <Input
              label="Hourly Rate"
              type="number"
              step="0.01"
              {...register('hourly_rate', {
                setValueAs: (value) => (value === '' ? undefined : Number(value)),
              })}
            />
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Bio
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[120px]"
              {...register('bio')}
            />
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm">
            <input type="checkbox" className="w-4 h-4" {...register('is_available')} />
            Available for appointments
          </label>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Specializations & Qualifications</h2>
          <div className="space-y-4">
            <Input
              label="Specializations (comma separated)"
              value={specializationsText}
              onChange={(e) => {
                const values = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                setValue('specializations', values, { shouldDirty: true });
              }}
            />
            {specializations.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {specializations.map((spec) => (
                  <span
                    key={spec}
                    className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            )}

            <Input
              label="Qualifications (comma separated)"
              value={qualificationsText}
              onChange={(e) => {
                const values = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                setValue('qualifications', values, { shouldDirty: true });
              }}
            />
            {qualifications.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {qualifications.map((q) => (
                  <span
                    key={q}
                    className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm"
                  >
                    {q}
                  </span>
                ))}
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={updateMutation.isPending}>
            Save Consultant Profile
          </Button>
        </div>
      </form>

      <DeleteProfileSection isDeleting={deleteMutation.isPending} onDelete={handleDeleteProfile} />
    </div>
  );
}

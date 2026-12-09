'use client';

import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { DeleteProfileSection } from '@/components/users/DeleteProfileSection';
import { uploadAvatar } from '@/services/upload.service';
import { useCompanyProfile, useDeleteOwnProfile, useUpdateCompanyProfile } from '@/hooks/useUsers';
import type { UpdateCompanyProfileInput } from '@/types/user.types';

export default function CompanyProfilePage() {
  const { data: profile, isLoading } = useCompanyProfile();
  const updateMutation = useUpdateCompanyProfile();
  const deleteMutation = useDeleteOwnProfile();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<UpdateCompanyProfileInput>();

  useEffect(() => {
    if (profile) {
      reset({
        company_name: profile.company_name,
        logo_url: profile.logo_url || undefined,
        website_url: profile.website_url || undefined,
        industry: profile.industry || undefined,
        company_size: profile.company_size || undefined,
        founded_year: profile.founded_year || undefined,
        description: profile.description || undefined,
        address: profile.address || undefined,
        city: profile.city || undefined,
        country: profile.country || undefined,
        phone: profile.phone || undefined,
        registration_number: profile.registration_number || undefined,
      });
    }
  }, [profile, reset]);

  const logoUrl = useWatch({ control, name: 'logo_url' }) || '';

  const onSubmit = (payload: UpdateCompanyProfileInput) => {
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Company Profile</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Maintain accurate company information for trust and discoverability.
          </p>
        </div>
        <Badge variant={profile?.is_verified ? 'success' : 'warning'}>
          {profile?.is_verified ? 'Verified Company' : 'Verification Pending'}
        </Badge>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <h2 className="text-lg font-semibold mb-4">Company Logo</h2>
          <ImageUpload
            value={logoUrl}
            onChange={(value) =>
              setValue('logo_url', value || undefined, {
                shouldDirty: true,
              })
            }
            onUpload={uploadAvatar}
            label="Upload Company Logo"
            helperText="Square logo recommended. JPG/PNG up to 10MB."
            aspectRatio="square"
          />
        </Card>

        <Card>
          <h2 className="text-lg font-semibold mb-4">Company Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Company Name"
              {...register('company_name', { required: 'Company name is required' })}
              error={errors.company_name?.message}
            />
            <Input label="Industry" {...register('industry')} />
            <Input label="Company Size" placeholder="e.g. 11-50" {...register('company_size')} />
            <Input
              label="Founded Year"
              type="number"
              {...register('founded_year', {
                setValueAs: (value) => (value === '' ? undefined : Number(value)),
              })}
            />
            <Input label="Phone" {...register('phone')} />
            <Input label="Registration Number" {...register('registration_number')} />
            <Input label="Website URL" {...register('website_url')} />
            <Input label="City" {...register('city')} />
            <Input label="Country" {...register('country')} />
            <Input label="Address" {...register('address')} />
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white min-h-[120px]"
              {...register('description')}
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" isLoading={updateMutation.isPending}>
            Save Company Profile
          </Button>
        </div>
      </form>

      <DeleteProfileSection isDeleting={deleteMutation.isPending} onDelete={handleDeleteProfile} />
    </div>
  );
}

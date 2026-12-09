'use client';

import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v3';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Badge } from '@/components/ui/Badge';
import { useAdminProfile, useUpdateAdminProfile, useAdminStats } from '@/hooks/useAdminProfile';
import { uploadAvatar } from '@/services/upload.service';
import PasswordChangeForm from '@/components/admin/PasswordChangeForm';
import type { UpdateAdminProfileInput } from '@/types/user.types';
import { AlertCircle } from 'lucide-react';

const updateAdminProfileSchema = z.object({
  first_name: z.string().min(1, 'First name is required').max(100),
  last_name: z.string().min(1, 'Last name is required').max(100),
  department: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  avatar_url: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  bio: z.string().max(2000).optional(),
});

type AdminProfileFormData = z.infer<typeof updateAdminProfileSchema>;

export default function AdminProfilePage() {
  const { data: profile, isLoading } = useAdminProfile();
  const { data: stats } = useAdminStats();
  const updateMutation = useUpdateAdminProfile();
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isDirty },
  } = useForm<AdminProfileFormData>({
    resolver: zodResolver(updateAdminProfileSchema),
  });

  useEffect(() => {
    if (profile) {
      reset({
        first_name: profile.first_name,
        last_name: profile.last_name,
        department: profile.department || '',
        phone: profile.phone || '',
        avatar_url: profile.avatar_url || '',
        bio: profile.bio || '',
      });
    }
  }, [profile, reset]);

  const avatarUrl = useWatch({ control, name: 'avatar_url' }) || '';
  const bioText = useWatch({ control, name: 'bio' }) || '';
  const bioCharCount = bioText?.length || 0;

  const onSubmit = (payload: AdminProfileFormData) => {
    updateMutation.mutate(payload, {
      onSuccess: () => {
        setEditMode(false);
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Profile</h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Manage your admin profile and account information
            </p>
          </div>
          {activeTab === 'profile' && (
            <Button
              variant={editMode ? 'secondary' : 'primary'}
              onClick={() => setEditMode(!editMode)}
              className="whitespace-nowrap"
            >
              {editMode ? 'Cancel' : 'Edit Profile'}
            </Button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-3 font-medium border-b-2 transition-all ${
              activeTab === 'profile'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Profile Information
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-6 py-3 font-medium border-b-2 transition-all ${
              activeTab === 'security'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-300'
            }`}
          >
            Security
          </button>
        </div>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          {/* Stats Overview */}
          {stats && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <Card className="p-4">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Total Users
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalUsers}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Students
                </p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalStudents}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Companies
                </p>
                <p className="text-2xl font-bold text-green-600">{stats.totalCompanies}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Consultants
                </p>
                <p className="text-2xl font-bold text-purple-600">{stats.totalConsultants}</p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">
                  Admins
                </p>
                <p className="text-2xl font-bold text-orange-600">{stats.totalAdmins}</p>
              </Card>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Avatar Section */}
            <Card>
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Avatar</h2>
              <ImageUpload
                value={avatarUrl}
                onChange={(value) => setValue('avatar_url', value || '', { shouldDirty: true })}
                onUpload={uploadAvatar}
                label="Upload Avatar"
                helperText="Use a clear image. JPG/PNG up to 10MB."
                aspectRatio="square"
                disabled={!editMode}
              />
            </Card>

            {/* Basic Information */}
            <Card>
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    {...register('first_name')}
                    placeholder="First name"
                    disabled={!editMode}
                    error={errors.first_name?.message}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    {...register('last_name')}
                    placeholder="Last name"
                    disabled={!editMode}
                    error={errors.last_name?.message}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Email
                  </label>
                  <Input value={profile?.email || ''} disabled readOnly type="email" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Status
                  </label>
                  <div className="pt-2">
                    <Badge variant={profile?.status === 'active' ? 'success' : 'warning'}>
                      {profile?.status?.charAt(0).toUpperCase()}
                      {profile?.status?.slice(1).toLowerCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>

            {/* Professional Information */}
            <Card>
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Professional Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Department
                  </label>
                  <Input
                    {...register('department')}
                    placeholder="e.g., Operations, Engineering"
                    disabled={!editMode}
                    error={errors.department?.message}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <Input
                    {...register('phone')}
                    placeholder="+1 (555) 000-0000"
                    type="tel"
                    disabled={!editMode}
                    error={errors.phone?.message}
                  />
                </div>
              </div>
            </Card>

            {/* Bio Section */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Bio</h2>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {bioCharCount}/2000 characters
                </span>
              </div>
              <div>
                <textarea
                  {...register('bio')}
                  placeholder="Tell us about yourself"
                  disabled={!editMode}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                    errors.bio
                      ? 'border-red-500 focus:ring-red-500'
                      : 'border-gray-300 dark:border-gray-600'
                  } ${
                    !editMode
                      ? 'bg-gray-50 dark:bg-gray-800 cursor-not-allowed'
                      : 'bg-white dark:bg-gray-700'
                  } text-gray-900 dark:text-white`}
                  rows={5}
                  maxLength={2000}
                />
                {errors.bio && <p className="mt-2 text-sm text-red-600">{errors.bio.message}</p>}
              </div>
            </Card>

            {/* Account Information */}
            <Card>
              <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Account Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Account Created</p>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {profile?.joined_at ? new Date(profile.joined_at).toLocaleDateString() : '-'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 mb-1">Last Updated</p>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {profile?.updated_at ? new Date(profile.updated_at).toLocaleDateString() : '-'}
                  </p>
                </div>
              </div>
            </Card>

            {/* Validation Messages */}
            {Object.keys(errors).length > 0 && editMode && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-800 dark:text-red-200">
                      Please fix the errors above before saving
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {editMode && (
              <div className="sticky bottom-0 bg-white dark:bg-gray-950 pt-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditMode(false);
                    reset();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={!isDirty || updateMutation.isPending}>
                  {updateMutation.isPending ? (
                    <>
                      <Spinner size="sm" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <PasswordChangeForm />
        </div>
      )}
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod/v3';
import { Eye, EyeOff, ShieldCheck, AlertTriangle, UserCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/authStore';
import { useChangePassword } from '@/hooks/useChangePassword';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character');

const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

const allowedRoles = ['student', 'company', 'consultant', 'admin'] as const;

export default function AccountSettingsPage() {
  const params = useParams<{ role?: string }>();
  const router = useRouter();
  const { user } = useAuthStore();
  const changePasswordMutation = useChangePassword();

  const roleFromPath = Array.isArray(params?.role) ? params.role[0] : params?.role;

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const form = useForm<ChangePasswordFormData>({
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const role = user?.role || 'student';

  const profilePathByRole: Record<string, string> = {
    student: '/student/profile',
    company: '/company/profile',
    consultant: '/consultant/profile',
    admin: '/admin/profile',
  };

  const dashboardPathByRole: Record<string, string> = {
    student: '/student',
    company: '/company',
    consultant: '/consultant',
    admin: '/admin',
  };

  const roleMismatch =
    !!roleFromPath &&
    allowedRoles.includes(roleFromPath as (typeof allowedRoles)[number]) &&
    roleFromPath !== role;

  const roleLabel = useMemo(() => role.charAt(0).toUpperCase() + role.slice(1), [role]);

  const onSubmit = form.handleSubmit((values) => {
    const parsed = changePasswordSchema.safeParse(values);
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field === 'oldPassword' || field === 'newPassword' || field === 'confirmPassword') {
          form.setError(field, { message: issue.message });
        }
      });
      return;
    }

    changePasswordMutation.mutate({
      oldPassword: values.oldPassword,
      newPassword: values.newPassword,
      confirmPassword: values.confirmPassword,
    });
  });

  if (roleMismatch) {
    return (
      <Card>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-300">
            <AlertTriangle className="h-5 w-5" />
            <h1 className="text-lg font-semibold">Unauthorized settings path</h1>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            You are signed in as {roleLabel}. Redirecting to your account settings.
          </p>
          <Button onClick={() => router.push(`/${role}/settings`)}>Go to my settings</Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Account Settings</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Update your credentials and keep your account secure.
          </p>
        </div>
        <Badge variant="info" className="w-fit">
          {roleLabel} account
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Account Summary</h2>
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-gray-600 dark:text-gray-400">
              Signed in as{' '}
              <span className="font-medium text-gray-900 dark:text-white">{user?.email}</span>
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Role:{' '}
              <span className="font-medium capitalize text-gray-900 dark:text-white">{role}</span>
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Email verification:{' '}
              <span className="font-medium text-gray-900 dark:text-white">
                {user?.isEmailVerified ? 'Verified' : 'Pending'}
              </span>
            </p>
          </div>

          <div className="mt-6 space-y-2">
            <Link href={dashboardPathByRole[role]}>
              <Button variant="outline" fullWidth>
                Back to Dashboard
              </Button>
            </Link>
            <Link href={profilePathByRole[role]}>
              <Button variant="ghost" fullWidth icon={<UserCircle className="h-4 w-4" />}>
                Edit Profile
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-300" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Change Password</h2>
          </div>
          <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
            After changing your password, you will be signed out from this device and asked to log
            in again.
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="relative">
              <Input
                id="oldPassword"
                label="Current Password"
                type={showCurrent ? 'text' : 'password'}
                autoComplete="current-password"
                error={form.formState.errors.oldPassword?.message}
                {...form.register('oldPassword')}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                className="absolute right-3 top-[38px] text-gray-500 hover:text-gray-700 dark:text-gray-300"
                aria-label="Toggle current password visibility"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="relative">
              <Input
                id="newPassword"
                label="New Password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                helperText="8+ chars with uppercase, lowercase, number, and special character"
                error={form.formState.errors.newPassword?.message}
                {...form.register('newPassword')}
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                className="absolute right-3 top-[38px] text-gray-500 hover:text-gray-700 dark:text-gray-300"
                aria-label="Toggle new password visibility"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="relative">
              <Input
                id="confirmPassword"
                label="Confirm New Password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                error={form.formState.errors.confirmPassword?.message}
                {...form.register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-3 top-[38px] text-gray-500 hover:text-gray-700 dark:text-gray-300"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                isLoading={changePasswordMutation.isPending}
                disabled={changePasswordMutation.isPending}
              >
                Update Password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

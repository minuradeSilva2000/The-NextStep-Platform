'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v3';
import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { forgotPassword, resetPassword } from '@/services/auth.service';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';

const emailSchema = z.object({
  email: z.string().email('Invalid email address'),
});

const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character');

const newPasswordSchema = z
  .object({
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type EmailFormData = z.infer<typeof emailSchema>;
type OtpFormData = z.infer<typeof otpSchema>;
type PasswordFormData = z.infer<typeof newPasswordSchema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');

  // Step 1: Email form
  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  });

  // Step 2: OTP form
  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
  });

  // Step 3: New password form
  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(newPasswordSchema),
  });

  const requestOtp = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data) => {
      toast.success(data.message);
      setStep(2);
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to send reset code';
      toast.error(message);
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: (data) => {
      toast.success(data.message);
      router.push('/login');
    },
    onError: (error: unknown) => {
      const message = error instanceof Error ? error.message : 'Failed to reset password';
      toast.error(message);
    },
  });

  const onEmailSubmit = (data: EmailFormData) => {
    setEmail(data.email);
    requestOtp.mutate({ email: data.email });
  };

  const onOtpSubmit = (data: OtpFormData) => {
    setOtp(data.otp);
    setStep(3);
  };

  const onPasswordSubmit = (data: PasswordFormData) => {
    resetPasswordMutation.mutate({
      email,
      otp,
      newPassword: data.newPassword,
    });
  };

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <div className="flex items-center justify-center space-x-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s === step
                  ? 'theme-bg-primary text-white'
                  : s < step
                    ? 'theme-bg-primary-soft theme-text-primary'
                    : 'theme-bg-surface-muted theme-muted-fg'
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div
                className={`w-12 h-1 ${s < step ? 'theme-bg-primary-soft' : 'theme-bg-surface-muted'}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Email Input */}
      {step === 1 && (
        <form onSubmit={emailForm.handleSubmit(onEmailSubmit)} className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold theme-fg">Reset Your Password</h3>
            <p className="mt-2 text-sm theme-muted-fg">
              Enter your email address and we'll send you a verification code
            </p>
          </div>

          <Input
            {...emailForm.register('email')}
            type="email"
            id="email"
            label="Email Address"
            placeholder="you@example.com"
            error={emailForm.formState.errors.email?.message}
          />

          <Button
            type="submit"
            disabled={requestOtp.isPending}
            fullWidth
            isLoading={requestOtp.isPending}
          >
            {requestOtp.isPending ? 'Sending...' : 'Send Reset Code'}
          </Button>
        </form>
      )}

      {/* Step 2: OTP Input */}
      {step === 2 && (
        <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold theme-fg">Enter Verification Code</h3>
            <p className="mt-2 text-sm theme-muted-fg">We sent a 6-digit code to {email}</p>
          </div>

          <Input
            {...otpForm.register('otp')}
            type="text"
            id="otp"
            maxLength={6}
            label="Verification Code"
            placeholder="000000"
            error={otpForm.formState.errors.otp?.message}
            className="text-center text-2xl tracking-widest font-mono"
          />

          <div className="flex gap-3">
            <Button type="button" onClick={() => setStep(1)} variant="outline" fullWidth>
              Back
            </Button>
            <Button type="submit" fullWidth>
              Verify Code
            </Button>
          </div>
        </form>
      )}

      {/* Step 3: New Password Input */}
      {step === 3 && (
        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold theme-fg">Create New Password</h3>
            <p className="mt-2 text-sm theme-muted-fg">Choose a strong password for your account</p>
          </div>

          <PasswordInput
            {...passwordForm.register('newPassword')}
            id="newPassword"
            label="New Password"
            placeholder="Create a strong password"
            error={passwordForm.formState.errors.newPassword?.message}
          />

          <PasswordInput
            {...passwordForm.register('confirmPassword')}
            id="confirmPassword"
            label="Confirm Password"
            placeholder="Confirm your password"
            error={passwordForm.formState.errors.confirmPassword?.message}
          />

          <Button
            type="submit"
            disabled={resetPasswordMutation.isPending}
            fullWidth
            isLoading={resetPasswordMutation.isPending}
          >
            {resetPasswordMutation.isPending ? 'Resetting...' : 'Reset Password'}
          </Button>
        </form>
      )}

      <p className="text-center text-sm theme-muted-fg">
        Remember your password?{' '}
        <Link href="/login" className="font-medium theme-text-primary theme-text-primary-hover">
          Sign in
        </Link>
      </p>
    </div>
  );
}

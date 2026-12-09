'use client';

import { useState, useEffect, Suspense } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod/v3';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { verifyEmail } from '@/services/auth.service';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

const verifyEmailSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

type VerifyEmailFormData = z.infer<typeof verifyEmailSchema>;

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isVerified, setIsVerified] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<VerifyEmailFormData>({
    resolver: zodResolver(verifyEmailSchema),
  });

  // Pre-fill email from query params
  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) {
      setValue('email', emailParam);
    }
  }, [searchParams, setValue]);

  const verifyMutation = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (data) => {
      toast.success(data.message);
      setIsVerified(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : 'Verification failed. Please try again.';
      toast.error(message);
    },
  });

  const onSubmit = (data: VerifyEmailFormData) => {
    verifyMutation.mutate(data);
  };

  if (isVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4 py-12">
        <div className="max-w-md w-full text-center">
          <div className="bg-[var(--surface)] py-12 px-6 shadow-lg rounded-2xl border border-[var(--border)]">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-[var(--success)]" />
            <h2 className="mb-2 text-2xl font-bold text-[var(--foreground)]">Email Verified!</h2>
            <p className="mb-6 text-[var(--muted-foreground)]">
              Your email has been successfully verified. Redirecting to login...
            </p>
            <Link
              href="/login"
              className="inline-block rounded-xl bg-[var(--primary)] px-6 py-2.5 font-medium text-white transition-colors hover:bg-[var(--primary-hover)]"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            Next<span className="text-[var(--primary)]">Step</span>
          </h1>
          <h2 className="mt-6 text-2xl font-semibold text-[var(--foreground)]">
            Verify Your Email
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Enter the verification code we sent to your email
          </p>
        </div>

        <div className="bg-[var(--surface)] py-8 px-6 shadow-lg rounded-2xl border border-[var(--border)]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-[var(--foreground)]"
              >
                Email Address
              </label>
              <input
                {...register('email')}
                type="email"
                id="email"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[var(--foreground)] shadow-sm focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)]"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-[var(--danger)]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="otp"
                className="mb-1 block text-sm font-medium text-[var(--foreground)]"
              >
                Verification Code
              </label>
              <input
                {...register('otp')}
                type="text"
                id="otp"
                maxLength={6}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-center font-mono text-2xl tracking-widest text-[var(--foreground)] shadow-sm focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--ring)]"
                placeholder="000000"
              />
              {errors.otp && (
                <p className="mt-1 text-sm text-[var(--danger)]">{errors.otp.message}</p>
              )}
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Check your email for the 6-digit verification code
              </p>
            </div>

            <button
              type="submit"
              disabled={verifyMutation.isPending}
              className="w-full rounded-xl bg-[var(--primary)] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {verifyMutation.isPending ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <span className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full"></span>
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

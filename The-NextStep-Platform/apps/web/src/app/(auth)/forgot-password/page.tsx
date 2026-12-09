import { ForgotPasswordForm } from '@/components/forms/ForgotPasswordForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Forgot Password | NextStep',
  description: 'Reset your NextStep account password',
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">
            Next<span className="text-[var(--primary)]">Step</span>
          </h1>
        </div>

        <div className="bg-[var(--surface)] py-8 px-6 shadow-lg rounded-2xl border border-[var(--border)]">
          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  );
}

import { Suspense } from 'react';
import { RegisterForm } from '@/components/forms/RegisterForm';
import { Metadata } from 'next';
import { Briefcase, GraduationCap, TrendingUp } from 'lucide-react';
import { BrandLogo } from '@/components/branding/BrandLogo';

export const metadata: Metadata = {
  title: 'Register | NextStep',
  description: 'Create your NextStep account',
};

export default function RegisterPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex relative overflow-hidden">
      {/* Left Panel - Branding - 40% */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-[#557c55] via-[#4a6d4a] to-[#2d3a2d] p-12 flex-col justify-between relative overflow-hidden">
        {/* Animated Background Doodles - Job Portal Themed */}
        <div className="absolute inset-0 overflow-hidden opacity-10">
          {/* Briefcase */}
          <svg
            className="absolute top-20 left-1/4 w-24 h-24 text-white animate-float"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" strokeWidth="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" strokeWidth="2" />
          </svg>

          {/* Graduation Cap */}
          <svg
            className="absolute bottom-40 right-1/4 w-28 h-28 text-[#e9edc9] animate-bounce-slow"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
            <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z" />
          </svg>

          {/* Lightbulb */}
          <svg
            className="absolute top-1/3 right-20 w-20 h-20 text-[#e9edc9] animate-pulse"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              d="M9 18h6M10 22h4M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 3v1M18.36 5.64l-.7.7M21 12h-1M5.64 5.64l.7.7M3 12h1"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* Document/Resume */}
          <svg
            className="absolute top-40 left-10 w-20 h-20 text-white animate-float"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" />
            <polyline points="14,2 14,8 20,8" strokeWidth="2" />
            <line x1="8" y1="13" x2="16" y2="13" strokeWidth="2" />
            <line x1="8" y1="17" x2="16" y2="17" strokeWidth="2" />
          </svg>

          {/* Target/Goal */}
          <svg
            className="absolute bottom-1/3 left-1/3 w-24 h-24 text-[#ccd5ae] animate-spin-slow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <circle cx="12" cy="12" r="10" strokeWidth="2" />
            <circle cx="12" cy="12" r="6" strokeWidth="2" />
            <circle cx="12" cy="12" r="2" strokeWidth="2" />
          </svg>

          {/* Trending Up Arrow */}
          <svg
            className="absolute top-1/2 right-10 w-24 h-24 text-white animate-bounce-slow"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <polyline
              points="23 6 13.5 15.5 8.5 10.5 1 18"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="17 6 23 6 23 12"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Chart/Growth */}
          <svg
            className="absolute bottom-20 left-20 w-20 h-20 text-[#e9edc9] animate-pulse"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <line x1="18" y1="20" x2="18" y2="10" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="20" x2="12" y2="4" strokeWidth="2" strokeLinecap="round" />
            <line x1="6" y1="20" x2="6" y2="14" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Checkmark Success */}
          <svg
            className="absolute top-10 right-32 w-20 h-20 text-white animate-float"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <polyline
              points="20 6 9 17 4 12"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="inline-flex rounded-3xl bg-white/95 px-5 py-3 shadow-2xl shadow-black/20 backdrop-blur-sm">
            <BrandLogo className="h-14 w-auto" width={420} height={122} priority />
          </div>
          <p className="text-[#e9edc9]/80 text-lg font-medium">
            Your next step in career development
          </p>
        </div>

        <div className="space-y-8 relative z-10">
          <div>
            <h2 className="text-3xl font-black text-white mb-6 leading-tight">
              Start your journey with NextStep
            </h2>
            <p className="text-[#e9edc9]/90 text-lg leading-relaxed font-medium">
              Join thousands of students, companies, and consultants building successful careers.
            </p>
          </div>

          <div className="grid gap-6">
            <div className="flex items-start space-x-4 group">
              <div className="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">For Students</h3>
                <p className="text-[#e9edc9]/70">Find internships, jobs, and career guidance</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 group">
              <div className="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">For Companies</h3>
                <p className="text-[#e9edc9]/70">Discover top talent and build your team</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 group">
              <div className="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">For Consultants</h3>
                <p className="text-[#e9edc9]/70">Share your expertise and guide careers</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-[#e9edc9]/40 text-sm relative z-10 font-bold">
          © 2026 NextStep. Built with passion.
        </div>
      </div>

      {/* Right Panel - Register Form - 60% */}
      <div className="w-full lg:w-3/5 flex items-center justify-center p-8 bg-[var(--background)] relative overflow-hidden">
        {/* Grid Overlay */}
        <div className="absolute inset-0 overflow-hidden opacity-30 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(var(--grid-line-1) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line-2) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
              WebkitMaskImage: 'radial-gradient(circle at center, black 50%, transparent 100%)',
              maskImage: 'radial-gradient(circle at center, black 50%, transparent 100%)',
            }}
          />
        </div>
        {/* Animated blur waves for right panel */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="blur-wave w-64 h-64 bg-[#557c55]/10 dark:bg-[#557c55]/5 top-10 -right-32" />
          <div className="blur-wave-delayed w-48 h-48 bg-[#ccd5ae]/10 dark:bg-[#ccd5ae]/5 bottom-20 -left-24" />
        </div>
        <div className="w-full max-w-2xl relative z-10">
          <div className="text-center mb-8 lg:hidden text-[var(--foreground)]">
            <BrandLogo className="mx-auto h-12 w-auto" width={320} height={92} priority />
          </div>

          <div className="bg-[var(--surface)] py-8 px-6 shadow-xl rounded-2xl border border-[var(--border)]">
            <div className="mb-6 bg-[var(--surface)]">
              <h2 className="text-2xl font-bold text-[var(--foreground)]">Create your account</h2>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Join NextStep and start your journey
              </p>
            </div>
            <Suspense
              fallback={
                <div className="flex h-[400px] items-center justify-center">
                  <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--primary)] border-t-transparent"></span>
                </div>
              }
            >
              <RegisterForm />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-sm text-[var(--muted-foreground)]">
            By signing up, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

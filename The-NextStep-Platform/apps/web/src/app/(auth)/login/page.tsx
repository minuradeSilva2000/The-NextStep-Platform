import { LoginForm } from '@/components/forms/LoginForm';
import { Metadata } from 'next';
import { Briefcase, GraduationCap } from 'lucide-react';
import { BrandLogo } from '@/components/branding/BrandLogo';

export const metadata: Metadata = {
  title: 'Login | NextStep',
  description: 'Sign in to your NextStep account',
};

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex relative overflow-hidden">
      {/* Left Panel - Branding - 40% */}
      <div className="hidden lg:flex lg:w-2/5 bg-gradient-to-br from-[#557c55] via-[#4a6d4a] to-[#2d3a2d] p-12 flex-col justify-between relative overflow-hidden">
        {/* Animated Background Doodles - Job Portal Themed */}
        <div className="absolute inset-0 overflow-hidden opacity-10">
          {/* Briefcase */}
          <svg
            className="absolute top-20 right-1/4 w-24 h-24 text-white animate-float"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" strokeWidth="2" />
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" strokeWidth="2" />
          </svg>

          {/* Graduation Cap */}
          <svg
            className="absolute bottom-40 left-1/4 w-28 h-28 text-[#e9edc9] animate-bounce-slow"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
            <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z" />
          </svg>

          {/* Lightbulb */}
          <svg
            className="absolute top-1/3 left-20 w-20 h-20 text-[#ccd5ae] animate-pulse"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path d="M9 18h6M10 22h4M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" strokeWidth="2" />
          </svg>
        </div>

        <div className="relative z-10">
          <div className="inline-flex rounded-3xl bg-white/95 px-5 py-3 shadow-2xl shadow-black/20 backdrop-blur-sm">
            <BrandLogo className="h-14 w-auto" width={420} height={122} priority />
          </div>
          <p className="text-[#e9edc9]/80 text-lg font-medium">
            {' '}
            Sri Lanka's leading career ecosystem
          </p>
        </div>

        <div className="space-y-8 relative z-10">
          <div>
            <h2 className="text-4xl font-black text-white mb-6 leading-tight">
              Empower Your <br /> Professional Path
            </h2>
            <p className="text-[#e9edc9]/90 text-lg leading-relaxed font-medium">
              Join the community of thousands achieving their professional goals through meaningful
              connections.
            </p>
          </div>

          <div className="grid gap-6">
            <div className="flex items-start space-x-4 group">
              <div className="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Smart Job Search</h3>
                <p className="text-[#e9edc9]/70">Find the perfect match for your skills</p>
              </div>
            </div>

            <div className="flex items-start space-x-4 group">
              <div className="flex-shrink-0 w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg">Vetted Talent</h3>
                <p className="text-[#e9edc9]/70">Connect with pre-verified candidates</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-[#e9edc9]/40 text-sm relative z-10 font-bold">
          © 2026 NextStep. Built with passion.
        </div>
      </div>

      {/* Right Panel - Login Form - 60% */}
      <div className="w-full lg:w-3/5 flex items-center justify-center p-8 bg-[var(--background)] relative overflow-hidden text-[var(--foreground)]">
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

        <div className="w-full max-w-lg relative z-10">
          <div className="text-center mb-10 lg:hidden text-[var(--foreground)]">
            <BrandLogo className="mx-auto h-12 w-auto" width={320} height={92} priority />
          </div>

          <div className="bg-[var(--surface)] py-10 px-8 lg:px-12 shadow-2xl rounded-[2.5rem] border border-[var(--border)]">
            <div className="mb-10 bg-[var(--surface)]">
              <h2 className="mb-3 text-4xl font-black tracking-tight text-[var(--foreground)]">
                Welcome Back
              </h2>
              <p className="text-lg font-medium text-[var(--muted-foreground)]">
                Please enter your details to continue.
              </p>
            </div>
            <LoginForm />
          </div>

          <p className="mt-8 text-center text-sm font-bold text-[var(--muted-foreground)]">
            Secure login with SSL encryption
          </p>
        </div>
      </div>
    </div>
  );
}

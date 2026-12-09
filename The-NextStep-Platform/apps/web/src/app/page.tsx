'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  GraduationCap,
  Building2,
  Briefcase,
  ArrowRight,
  Star,
  LayoutDashboard,
  FileText,
  Users,
  PlusCircle,
  Calendar,
  Sparkles,
  TrendingUp,
  Shield,
  Zap,
  ChevronLeft,
  ChevronRight,
  Quote,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { useAuthStore, type UserRole } from '@/stores/authStore';
import heroImage from '@/images/hero-section.png';

/* ─── Multi-layer flowing wave divider ──────────────────────────────── */
function MultiWave() {
  const layers = [
    {
      path: 'M0,40 C240,70 480,10 720,40 C960,70 1200,10 1440,40 L1440,80 L0,80 Z',
      fillOpacity: 0.25,
      anim: 'wave-flow-3',
    },
    {
      path: 'M0,55 C180,30 360,80 540,55 C720,30 900,80 1080,55 C1260,30 1440,75 1440,55 L1440,80 L0,80 Z',
      fillOpacity: 0.5,
      anim: 'wave-flow-2',
    },
    {
      path: 'M0,65 C200,45 400,80 600,65 C800,50 1000,75 1200,65 C1320,58 1400,68 1440,65 L1440,80 L0,80 Z',
      fillOpacity: 1,
      anim: 'wave-flow-1',
    },
  ];

  return (
    <div className="relative h-20 overflow-hidden">
      {layers.map(({ path, fillOpacity, anim }, i) => (
        <div key={i} className={`wave-layer ${anim}`}>
          {[0, 1].map((j) => (
            <svg key={j} viewBox="0 0 1440 80" preserveAspectRatio="none" className="wave-svg">
              <path fill="currentColor" fillOpacity={fillOpacity} d={path} />
            </svg>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ─── Logged-in home helpers ─────────────────────────────────────────── */
function getRoleMessage(role?: UserRole) {
  switch (role) {
    case 'student':
      return 'Ready to find your next opportunity?';
    case 'company':
      return 'Manage your job postings and discover top talent.';
    case 'consultant':
      return 'Help students achieve their career goals.';
    case 'admin':
      return 'Oversee and manage the NextStep platform.';
    default:
      return 'What would you like to do today?';
  }
}

function getDashboardHref(role?: UserRole) {
  const map: Record<string, string> = {
    student: '/student',
    company: '/company',
    consultant: '/consultant',
    admin: '/admin',
  };
  return role ? (map[role] ?? '/') : '/';
}

interface QuickAction {
  label: string;
  href: string;
  Icon: React.ElementType;
}

function getQuickActions(role?: UserRole): QuickAction[] {
  switch (role) {
    case 'student':
      return [
        { label: 'Browse Jobs', href: '/jobs', Icon: Briefcase },
        { label: 'My Applications', href: '/student/applications', Icon: FileText },
        { label: 'Dashboard', href: '/student', Icon: LayoutDashboard },
        { label: 'Career Guidance', href: '/consultants', Icon: Users },
      ];
    case 'company':
      return [
        { label: 'Post a Job', href: '/company/jobs/new', Icon: PlusCircle },
        { label: 'Manage Jobs', href: '/company/jobs', Icon: Briefcase },
        { label: 'View Applicants', href: '/company/jobs', Icon: Users },
        { label: 'Dashboard', href: '/company', Icon: LayoutDashboard },
      ];
    case 'consultant':
      return [
        { label: 'Appointments', href: '/consultant', Icon: Calendar },
        { label: 'Browse Jobs', href: '/jobs', Icon: Briefcase },
        { label: 'Dashboard', href: '/consultant', Icon: LayoutDashboard },
        { label: 'My Profile', href: '/consultant', Icon: Users },
      ];
    case 'admin':
      return [
        { label: 'Pending Jobs', href: '/admin/jobs/pending', Icon: Briefcase },
        { label: 'Manage Users', href: '/admin', Icon: Users },
        { label: 'Dashboard', href: '/admin', Icon: LayoutDashboard },
        { label: 'All Jobs', href: '/jobs', Icon: FileText },
      ];
    default:
      return [];
  }
}

/* ─── Team Carousel ──────────────────────────────────────────────────── */
const TEAM = [
  {
    name: 'Imesh Bandara',
    role: 'Founder',
    initials: 'IB',
    tagline: 'Turning vision into reality, one commit at a time.',
    gradientFrom: '#557c55',
    gradientTo: '#4e6e81',
    linkedin: '#',
    github: '#',
  },
  {
    name: 'Sithira Janiya',
    role: 'Co-Founder',
    initials: 'SJ',
    tagline: 'Building bridges between talent and opportunity.',
    gradientFrom: '#4e6e81',
    gradientTo: '#557c55',
    linkedin: '#',
    github: '#',
  },
  {
    name: 'Kavindi Hiranya',
    role: 'Co-Founder',
    initials: 'KH',
    tagline: 'Designing experiences that inspire and delight.',
    gradientFrom: '#557c55',
    gradientTo: '#ccd5ae',
    linkedin: '#',
    github: '#',
  },
  {
    name: 'Sadali Weerasinghe',
    role: 'Co-Founder',
    initials: 'SW',
    tagline: 'Crafting the future of career tech in Sri Lanka.',
    gradientFrom: '#81604a',
    gradientTo: '#557c55',
    linkedin: '#',
    github: '#',
  },
];

function TeamCarousel() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const total = TEAM.length;

  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total]);

  useEffect(() => {
    if (paused) return;
    timerRef.current = setInterval(next, 3500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, next]);

  return (
    <section id="team" className="py-28 bg-[var(--surface-muted)] overflow-hidden relative">
      {/* Decorative background pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: 'radial-gradient(circle, var(--border) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
      {/* Ambient blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 rounded-full blur-[120px] opacity-20 bg-[var(--primary)] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-64 h-64 rounded-full blur-[100px] opacity-15 bg-[var(--accent)] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="mb-16 text-center">
          <div className="inline-flex items-center gap-2 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] px-4 py-1.5 rounded-full text-sm font-bold mb-6">
            <Users className="w-4 h-4" />
            The People Behind NextStep
          </div>
          <h2 className="text-5xl font-black tracking-tight text-[var(--foreground)] mb-4">
            Meet Our Team
          </h2>
          <p className="max-w-xl mx-auto text-lg text-[var(--body-text)]">
            A passionate team building Sri Lanka&apos;s leading career ecosystem.
          </p>
          <div className="w-20 h-2 bg-[var(--primary)] mx-auto rounded-full mt-6" />
        </div>

        {/* Carousel wrapper */}
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Cards track */}
          <div className="overflow-hidden rounded-3xl">
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {TEAM.map((member) => (
                <div key={member.name} className="min-w-full px-4">
                  <div className="group relative bg-[var(--surface)] rounded-3xl border border-[var(--border)] shadow-xl overflow-hidden">
                    {/* Top gradient banner */}
                    <div
                      className="h-36 w-full relative"
                      style={{
                        background: `linear-gradient(135deg, ${member.gradientFrom}, ${member.gradientTo})`,
                      }}
                    >
                      {/* Decorative circles on banner */}
                      <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10" />
                      <div className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full bg-black/10" />
                      {/* Role badge */}
                      <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
                        {member.role}
                      </div>
                    </div>

                    {/* Content area */}
                    <div className="px-10 pt-0 pb-10 flex flex-col md:flex-row items-center md:items-start gap-8">
                      {/* Avatar — overlaps banner */}
                      <div className="relative flex-shrink-0 -mt-14">
                        <div
                          className="w-28 h-28 rounded-2xl flex items-center justify-center shadow-2xl border-4 border-[var(--surface)]"
                          style={{
                            background: `linear-gradient(135deg, ${member.gradientFrom}, ${member.gradientTo})`,
                          }}
                        >
                          <span className="text-4xl font-black text-white">{member.initials}</span>
                        </div>
                        {/* Online dot */}
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-[var(--success)] rounded-full border-2 border-[var(--surface)]" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 text-center md:text-left pt-3">
                        <h3 className="text-3xl font-black text-[var(--foreground)] mb-1">
                          {member.name}
                        </h3>
                        <p className="text-sm font-bold text-[var(--primary)] uppercase tracking-widest mb-4">
                          {member.role}
                        </p>

                        {/* Tagline / quote */}
                        <div className="relative inline-block mb-6">
                          <Quote className="absolute -top-2 -left-3 w-5 h-5 text-[var(--primary)]/30" />
                          <p className="text-lg italic text-[var(--body-text)] pl-4">
                            {member.tagline}
                          </p>
                        </div>

                        {/* Social links */}
                        <div className="flex gap-3 justify-center md:justify-start">
                          <a
                            href={member.linkedin}
                            aria-label={`${member.name} LinkedIn`}
                            className="inline-flex items-center gap-2 bg-[var(--primary-soft)] hover:bg-[var(--primary)] text-[var(--primary)] hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
                              <circle cx="4" cy="4" r="2" />
                            </svg>
                            LinkedIn
                          </a>
                          <a
                            href={member.github}
                            aria-label={`${member.name} GitHub`}
                            className="inline-flex items-center gap-2 bg-[var(--primary-soft)] hover:bg-[var(--primary)] text-[var(--primary)] hover:text-white px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300"
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                              <path
                                d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"
                                strokeWidth="2"
                                stroke="currentColor"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                            GitHub
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Prev / Next arrows */}
          <button
            type="button"
            onClick={prev}
            aria-label="Previous team member"
            className="absolute -left-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-lg flex items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-all duration-300 z-20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next team member"
            className="absolute -right-5 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-lg flex items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-all duration-300 z-20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dot indicators + member thumbnails */}
        <div className="mt-10 flex flex-col items-center gap-6">
          {/* Dots */}
          <div className="flex items-center gap-3">
            {TEAM.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Go to team member ${i + 1}`}
                className={`rounded-full transition-all duration-400 ${
                  i === current
                    ? 'w-8 h-3 bg-[var(--primary)]'
                    : 'w-3 h-3 bg-[var(--border)] hover:bg-[var(--primary)]/50'
                }`}
              />
            ))}
          </div>

          {/* Thumbnail strip */}
          <div className="flex items-center gap-4">
            {TEAM.map((member, i) => (
              <button
                key={member.name}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`View ${member.name}`}
                className={`flex flex-col items-center gap-1.5 transition-all duration-300 ${
                  i === current ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-70 scale-100'
                }`}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-sm font-black shadow-md"
                  style={{
                    background: `linear-gradient(135deg, ${member.gradientFrom}, ${member.gradientTo})`,
                  }}
                >
                  {member.initials}
                </div>
                <span className="text-xs font-bold text-[var(--muted-foreground)] hidden sm:block">
                  {member.name.split(' ')[0]}
                </span>
              </button>
            ))}
          </div>

          {/* Progress bar */}
          <div className="w-48 h-1 bg-[var(--border)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--primary)] rounded-full transition-all duration-700"
              style={{ width: `${((current + 1) / total) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────── */

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  useEffect(() => {
    const timeout = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timeout);
  }, []);
  const isLoggedIn = mounted && isAuthenticated;

  return (
    <div className="min-h-screen bg-[var(--background)] transition-colors duration-300 selection:bg-[var(--primary-soft)] selection:text-[var(--foreground)]">
      {/* ── Navbar ────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link
            href="/"
            className="flex items-center text-2xl font-bold tracking-tight text-[var(--foreground)]"
          >
            <BrandLogo className="h-11 w-auto" width={360} height={104} priority />
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            {isLoggedIn ? (
              <div className="flex items-center gap-4">
                <span className="hidden sm:block font-medium text-[var(--muted-foreground)]">
                  {user?.name?.split(' ')[0]}
                </span>
                <Link
                  href={getDashboardHref(user?.role)}
                  className="bg-[var(--primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--primary-hover)] shadow-lg transition-all duration-300 active:scale-95"
                >
                  Dashboard
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                <Link
                  href="/login"
                  className="font-semibold text-[var(--muted-foreground)] transition-colors duration-300 hover:text-[var(--primary)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="bg-[var(--primary)] text-white px-7 py-2.5 rounded-full font-semibold hover:bg-[var(--primary-hover)] shadow-xl transition-all duration-300 active:scale-95"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative pt-44 pb-32 px-6 overflow-hidden">
        {/* Ambient background blobs */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-[32rem] h-[32rem] rounded-full blur-[120px] opacity-30 bg-[var(--primary)]" />
          <div className="absolute bottom-10 right-1/4 w-80 h-80 rounded-full blur-[100px] opacity-20 bg-[var(--accent)]" />
          <div className="absolute top-40 right-10 w-64 h-64 rounded-full blur-[80px] opacity-15 bg-[var(--secondary)]" />
        </div>

        <div className="max-w-7xl mx-auto">
          {isLoggedIn ? (
            /* ── Logged-in Home State ──────────────────────────────── */
            <div className="max-w-4xl">
              {/* Role badge */}
              <div className="inline-flex items-center gap-2 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] px-4 py-1.5 rounded-full text-sm font-bold mb-8 capitalize animate-fadeIn">
                <Star className="w-4 h-4 fill-current" />
                {user?.role} Portal
              </div>

              {/* Welcome heading */}
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-black text-[var(--foreground)] mb-8 leading-[1.1] animate-fadeIn tracking-tight text-balance">
                Welcome back,
                <br />
                <span className="text-transparent bg-clip-text bg-linear-to-r from-[var(--primary)] to-[var(--accent)]">
                  {user?.name?.split(' ')[0]}!
                </span>
              </h1>
              <p className="mb-12 max-w-2xl animate-fadeIn text-xl leading-relaxed text-[var(--body-text)]">
                {getRoleMessage(user?.role)}
              </p>

              {/* Quick Action Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16 max-w-5xl">
                {getQuickActions(user?.role).map((action, idx) => (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="group flex flex-col items-center gap-4 p-7 bg-[var(--surface)] backdrop-blur-sm rounded-3xl border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--surface-strong)] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
                    style={{ animationDelay: `${idx * 80}ms` }}
                  >
                    <div className="w-16 h-16 bg-[var(--primary-soft)] group-hover:bg-[var(--primary)] rounded-2xl flex items-center justify-center transition-colors duration-300">
                      <action.Icon className="w-8 h-8 text-[var(--primary)] group-hover:text-white transition-colors duration-300" />
                    </div>
                    <span className="text-sm font-bold text-[var(--foreground)] text-center">
                      {action.label}
                    </span>
                  </Link>
                ))}
              </div>

              {/* CTA */}
              <div className="flex flex-col sm:flex-row gap-6">
                <Link
                  href={getDashboardHref(user?.role)}
                  className="inline-flex items-center justify-center gap-3 bg-[var(--primary)] text-white px-10 py-5 rounded-2xl text-lg font-bold hover:bg-[var(--primary-hover)] shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
                >
                  Go to Dashboard
                  <ArrowRight className="w-6 h-6" />
                </Link>
              </div>
            </div>
          ) : (
            /* ── Landing (Guest) State ─────────────────────────────── */
            <div className="grid lg:grid-cols-2 gap-20 items-center">
              <div>
                {/* Trust badge */}
                <div className="inline-flex items-center gap-2 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] px-4 py-1.5 rounded-full text-sm font-bold mb-8">
                  <div className="w-2 h-2 bg-[var(--primary)] rounded-full animate-ping" />
                  Trusted by 1,000+ Students
                </div>

                {/* Main heading */}
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-black text-[var(--foreground)] mb-8 leading-[1.1] tracking-tight">
                  Your Future <br />
                  <span className="text-transparent bg-clip-text bg-linear-to-r from-[var(--primary)] to-[var(--accent)]">
                    Unfolds Here
                  </span>
                </h1>

                <p className="mb-12 max-w-xl text-balance text-xl leading-relaxed text-[var(--body-text)]">
                  Connecting ambitions with opportunities. Join the next generation of professionals
                  on Sri Lanka&apos;s leading career ecosystem.
                </p>

                {/* CTA buttons */}
                <div className="flex flex-col sm:flex-row gap-6">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-3 bg-[var(--primary)] text-white px-10 py-5 rounded-2xl text-lg font-bold hover:bg-[var(--primary-hover)] shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
                  >
                    Get Started Now
                    <ArrowRight className="w-6 h-6" />
                  </Link>
                  <Link
                    href="#how-it-works"
                    className="inline-flex items-center justify-center gap-3 bg-[var(--surface)] text-[var(--foreground)] border-2 border-[var(--border)] px-10 py-5 rounded-2xl text-lg font-bold hover:bg-[var(--surface-strong)] hover:border-[var(--primary)] transition-all duration-300"
                  >
                    Learn More
                  </Link>
                </div>

                {/* Stats row */}
                <div className="mt-16 pt-12 border-t border-[var(--border)] grid grid-cols-3 gap-8">
                  {[
                    { label: 'Placements', val: '2k+' },
                    { label: 'Partners', val: '150+' },
                    { label: 'Growth', val: '98%' },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <div className="text-3xl font-black text-[var(--primary)]">{stat.val}</div>
                      <div className="text-sm font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero image */}
              <div className="relative">
                <div className="absolute -inset-4 bg-linear-to-br from-[var(--primary)]/20 to-transparent blur-3xl rounded-[3rem]" />
                <div className="relative aspect-square rounded-[3rem] overflow-hidden border-8 border-[var(--surface)] shadow-2xl">
                  <Image
                    src={heroImage}
                    alt="NextStep Platform"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Wave Divider ─────────────────────────────────────────────── */}
      <div className="text-[var(--surface-muted)]">
        <MultiWave />
      </div>

      {/* ── "How It Works" / Roles Section ───────────────────────────── */}
      <section id="how-it-works" className="py-32 bg-[var(--surface-muted)]">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section header */}
          <div className="mb-24 text-center">
            <div className="inline-flex items-center gap-2 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] px-4 py-1.5 rounded-full text-sm font-bold mb-6">
              <Sparkles className="w-4 h-4" />
              One Platform, Many Paths
            </div>
            <h2 className="mb-6 text-5xl font-black tracking-tight text-[var(--foreground)]">
              A Platform For Everyone
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-[var(--body-text)]">
              Whether you&apos;re starting your career, hiring top talent, or sharing expertise —
              NextStep has you covered.
            </p>
            <div className="w-24 h-2 bg-[var(--primary)] mx-auto rounded-full mt-6" />
          </div>

          {/* Role cards */}
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                role: 'Students',
                icon: GraduationCap,
                href: '/register?role=student',
                desc: 'Access exclusive job listings, high-quality consultations, and a modern CV builder.',
                features: ['Smart Job Matching', 'Mock Interviews', 'Free CV Templates'],
                accentBg: 'bg-[var(--primary-soft)]',
                accentText: 'text-[var(--primary)]',
                btnBg: 'bg-[var(--primary)] hover:bg-[var(--primary-hover)]',
              },
              {
                role: 'Companies',
                icon: Building2,
                href: '/register?role=company',
                desc: 'Find and vet top talent using our integrated quiz system and management portal.',
                features: ['Automated Tests', 'Applicant Tracking', 'One-Click Hiring'],
                accentBg: 'bg-[var(--accent-soft)]',
                accentText: 'text-[var(--accent)]',
                btnBg: 'bg-[var(--accent)] hover:opacity-90',
              },
              {
                role: 'Consultants',
                icon: Briefcase,
                href: '/register?role=consultant',
                desc: 'Monetize your expertise by offering guidance to the next generation of talent.',
                features: ['Flexible Scheduling', 'Direct Messaging', 'Impactful Mentorship'],
                accentBg: 'bg-[var(--primary-soft)]',
                accentText: 'text-[var(--primary)]',
                btnBg: 'bg-[var(--primary)] hover:bg-[var(--primary-hover)]',
              },
            ].map((card) => (
              <div
                key={card.role}
                className="group relative bg-[var(--surface)] p-10 rounded-[2.5rem] border border-[var(--border)] shadow-sm hover:shadow-2xl hover:border-[var(--primary)] hover:-translate-y-4 transition-all duration-500"
              >
                {/* Icon */}
                <div
                  className={`w-20 h-20 rounded-3xl mb-8 flex items-center justify-center transition-transform group-hover:rotate-12 duration-500 ${card.accentBg}`}
                >
                  <card.icon className={`w-10 h-10 ${card.accentText}`} />
                </div>

                <h3 className="mb-4 text-3xl font-black text-[var(--foreground)]">{card.role}</h3>
                <p className="mb-8 text-lg leading-relaxed text-[var(--body-text)]">{card.desc}</p>

                {/* Features list */}
                <div className="space-y-4 mb-10">
                  {card.features.map((f) => (
                    <div
                      key={f}
                      className="flex items-center gap-3 font-semibold text-[var(--body-text)]"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                      {f}
                    </div>
                  ))}
                </div>

                {/* CTA button */}
                <Link
                  href={card.href}
                  className={`inline-flex items-center justify-center w-full py-4 rounded-2xl font-black text-white transition-all duration-300 shadow-xl shadow-black/10 ${card.btnBg}`}
                >
                  Join as {card.role.slice(0, -1)}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature Highlights ────────────────────────────────────────── */}
      <section className="py-32 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20 text-center">
            <h2 className="text-4xl font-black text-[var(--foreground)] mb-4">
              Why Choose NextStep?
            </h2>
            <div className="w-16 h-1.5 bg-[var(--primary)] mx-auto rounded-full" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                Icon: Zap,
                title: 'Lightning Fast',
                desc: 'Apply to jobs and connect with consultants in minutes.',
              },
              {
                Icon: Shield,
                title: 'Verified & Safe',
                desc: 'Every company and consultant is verified before listing.',
              },
              {
                Icon: TrendingUp,
                title: 'Growth Focused',
                desc: 'Data-driven insights to accelerate your career trajectory.',
              },
              {
                Icon: Users,
                title: 'Community Driven',
                desc: 'A thriving network of 1,000+ ambitious professionals.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="group p-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--primary)] hover:bg-[var(--surface-strong)] hover:-translate-y-2 transition-all duration-400 shadow-sm hover:shadow-xl"
              >
                <div className="w-14 h-14 bg-[var(--primary-soft)] rounded-2xl flex items-center justify-center mb-6 group-hover:bg-[var(--primary)] transition-colors duration-300">
                  <feat.Icon className="w-7 h-7 text-[var(--primary)] group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-black text-[var(--foreground)] mb-3">{feat.title}</h3>
                <p className="text-[var(--body-text)] leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Meet Our Team (Carousel) ───────────────────────────────────── */}
      <TeamCarousel />

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="bg-[var(--surface-muted)] border-t border-[var(--border)]">
        {/* Main footer grid */}
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <BrandLogo className="h-10 w-auto mb-5" width={360} height={104} />
            <p className="text-sm leading-relaxed text-[var(--body-text)] mb-6">
              Sri Lanka&apos;s leading career platform — connecting students, companies, and
              consultants to build the next generation of professionals.
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
              <span className="text-xs font-bold text-[var(--muted-foreground)]">
                Platform is live
              </span>
            </div>
          </div>

          {/* Platform links */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--primary)] mb-5">
              Platform
            </h3>
            <ul className="space-y-3">
              {[
                { label: 'Browse Jobs', href: '/jobs' },
                { label: 'Find Consultants', href: '/consultants' },
                { label: 'Upcoming Events', href: '/events' },
                { label: 'Freelance Work', href: '/freelance' },
                { label: 'CV Builder', href: '/student' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm font-semibold text-[var(--body-text)] hover:text-[var(--primary)] transition-colors duration-200 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-[var(--border)] group-hover:bg-[var(--primary)] transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Join as */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--primary)] mb-5">
              Join As
            </h3>
            <ul className="space-y-3">
              {[
                { label: 'Student', href: '/register?role=student' },
                { label: 'Company', href: '/register?role=company' },
                { label: 'Consultant', href: '/register?role=consultant' },
                { label: 'Sign In', href: '/login' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm font-semibold text-[var(--body-text)] hover:text-[var(--primary)] transition-colors duration-200 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-[var(--border)] group-hover:bg-[var(--primary)] transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & contact */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[var(--primary)] mb-5">
              Legal &amp; Support
            </h3>
            <ul className="space-y-3">
              {[
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms & Conditions', href: '/terms' },
                { label: 'Contact Us', href: '#' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm font-semibold text-[var(--body-text)] hover:text-[var(--primary)] transition-colors duration-200 flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-[var(--border)] group-hover:bg-[var(--primary)] transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 p-4 bg-[var(--primary-soft)] rounded-2xl border border-[var(--border)]">
              <p className="text-xs font-bold text-[var(--primary)] mb-1">Have a question?</p>
              <a
                href="mailto:hello@nextstep.lk"
                className="text-xs text-[var(--body-text)] hover:text-[var(--primary)] transition-colors font-semibold"
              >
                hello@nextstep.lk
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-[var(--border)]">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">
              &copy; 2026 NextStep Platform. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link
                href="/privacy"
                className="text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors"
              >
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

'use client';

import Link from 'next/link';
import type { ComponentType } from 'react';
import {
  ArrowLeft,
  Eye,
  Lock,
  Database,
  Share2,
  UserCheck,
  Scale,
  Mail,
  Bell,
  Shield,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { BrandLogo } from '@/components/branding/BrandLogo';

const LAST_UPDATED = 'April 25, 2026';

interface Section {
  id: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  content: string[];
}

interface Badge {
  icon: ComponentType<{ className?: string }>;
  label: string;
}

const SECTIONS = [
  {
    id: 'overview',
    icon: Eye,
    title: '1. Overview',
    content: [
      'NextStep ("we", "us", "our") is committed to protecting your personal information. This Privacy Policy explains what data we collect, how we use it, and the choices you have regarding your information.',
      'This policy applies to all users of the NextStep platform — including students, companies, and career consultants — whether accessed via our website or any associated services.',
      'By using NextStep, you consent to the practices described in this Privacy Policy. If you do not agree, please discontinue use of our services.',
    ],
  },
  {
    id: 'collection',
    icon: Database,
    title: '2. Information We Collect',
    content: [
      'We collect information you provide directly when creating an account, completing your profile, posting jobs, or communicating through the platform. This includes:',
      '• Identity data: name, email address, phone number, date of birth.',
      '• Professional data: CV/resume, work experience, education, skills, and certifications.',
      '• Company data: business name, registration details, job postings, and hiring preferences.',
      '• Payment data: billing information processed securely via our payment gateway partners.',
      '• Communications: messages, feedback, and support requests sent through the platform.',
      'We also automatically collect certain technical data when you use our Service, including IP address, browser type, device information, pages visited, and usage patterns — to improve the performance and security of our platform.',
    ],
  },
  {
    id: 'use',
    icon: UserCheck,
    title: '3. How We Use Your Information',
    content: [
      'We use your personal data to:',
      '• Create and manage your account and provide core platform features.',
      '• Match students with relevant job opportunities and consultants.',
      '• Process payments and manage subscriptions.',
      '• Send transactional emails (account verification, password resets, application updates).',
      '• Send periodic newsletters or platform updates — you may opt out at any time.',
      '• Analyse usage patterns to improve platform performance, features, and user experience.',
      '• Comply with legal obligations and enforce our Terms and Conditions.',
      'We will never sell your personal data to third parties for their marketing purposes.',
    ],
  },
  {
    id: 'sharing',
    icon: Share2,
    title: '4. Information Sharing & Disclosure',
    content: [
      'We share your information only in the following circumstances:',
      '• With other users: Your profile information (name, role, skills) is visible to relevant parties on the platform — e.g., your CV is visible to companies you apply to.',
      '• With service providers: Trusted third-party vendors who help operate our platform (hosting, payments, analytics). These partners process data on our behalf and are bound by confidentiality agreements.',
      '• For legal compliance: When required by law, court order, or governmental authority.',
      '• Business transfers: In the event of a merger, acquisition, or sale of assets, your data may be transferred to the acquiring entity.',
      'We do not share your data with advertisers or data brokers.',
    ],
  },
  {
    id: 'cookies',
    icon: Database,
    title: '5. Cookies & Tracking',
    content: [
      'We use cookies and similar tracking technologies to enhance your experience on our platform. Cookies help us remember your preferences, keep you logged in, and understand how the platform is used.',
      'Types of cookies we use:',
      '• Essential cookies: Required for the platform to function correctly (session management, security).',
      '• Analytics cookies: Help us understand user behaviour to improve our service.',
      '• Preference cookies: Remember your settings such as theme (light/dark mode) and language.',
      'You can control cookie preferences through your browser settings. Disabling certain cookies may affect platform functionality.',
    ],
  },
  {
    id: 'retention',
    icon: Lock,
    title: '6. Data Retention',
    content: [
      'We retain your personal data for as long as your account is active or as needed to provide the Service. You may request deletion of your account and associated data at any time.',
      'Certain data may be retained longer where required by law, to resolve disputes, prevent fraud, or enforce our agreements.',
      'Anonymised and aggregated data (which cannot identify you) may be retained indefinitely for analytics and platform improvement.',
    ],
  },
  {
    id: 'security',
    icon: Shield,
    title: '7. Data Security',
    content: [
      'We implement industry-standard technical and organisational measures to protect your personal data against unauthorised access, alteration, disclosure, or destruction.',
      'These measures include encryption of data in transit (TLS/HTTPS), secure storage, access controls, and regular security assessments.',
      'While we take data security seriously, no internet transmission or electronic storage is 100% secure. In the event of a data breach that affects your rights, we will notify you as required by applicable law.',
    ],
  },
  {
    id: 'rights',
    icon: UserCheck,
    title: '8. Your Rights',
    content: [
      'Depending on your jurisdiction, you may have the following rights regarding your personal data:',
      '• Access: Request a copy of the personal data we hold about you.',
      '• Correction: Request that inaccurate or incomplete data be corrected.',
      '• Deletion: Request that your personal data be deleted ("right to be forgotten").',
      '• Portability: Request your data in a structured, machine-readable format.',
      '• Objection: Object to certain types of processing, including marketing communications.',
      'To exercise any of these rights, contact us at privacy@nextstep.lk. We will respond within 30 days.',
    ],
  },
  {
    id: 'children',
    icon: Scale,
    title: "9. Children's Privacy",
    content: [
      'NextStep is not intended for individuals under the age of 18. We do not knowingly collect personal information from children.',
      'If we become aware that we have inadvertently collected data from a minor, we will take immediate steps to delete that information. Please contact us if you believe a minor has registered on our platform.',
    ],
  },
  {
    id: 'updates',
    icon: Bell,
    title: '10. Updates to This Policy',
    content: [
      'We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors.',
      'When we make significant changes, we will notify you via email or a prominent notice on the platform before the changes take effect. The "Last Updated" date at the top of this page will always reflect the most recent revision.',
    ],
  },
  {
    id: 'contact',
    icon: Mail,
    title: '11. Contact & Data Controller',
    content: [
      'NextStep is the data controller for personal information collected through the platform.',
      '• Privacy enquiries: privacy@nextstep.lk',
      '• Legal enquiries: legal@nextstep.lk',
      '• Address: NextStep Platform, Colombo, Sri Lanka',
      'We are committed to working with you to resolve any concerns about your privacy.',
    ],
  },
] satisfies Section[];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] transition-colors duration-300">
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/">
            <BrandLogo className="h-10 w-auto" width={360} height={104} priority />
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative pt-28 pb-20 overflow-hidden bg-[var(--surface-muted)]">
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, var(--border) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full blur-[120px] opacity-20 bg-[var(--accent)] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] px-4 py-1.5 rounded-full text-sm font-bold mb-6">
            <Lock className="w-4 h-4" />
            Legal Document
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight text-[var(--foreground)] mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-[var(--body-text)] max-w-2xl mx-auto mb-6">
            Your privacy matters to us. This policy explains how NextStep collects, uses, and
            protects your personal information.
          </p>
          <span className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] bg-[var(--surface)] border border-[var(--border)] px-4 py-2 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)] inline-block" />
            Last updated: {LAST_UPDATED}
          </span>
        </div>
      </div>

      {/* Trust badges */}
      <div className="bg-[var(--background)] border-b border-[var(--border)] py-6">
        <div className="max-w-4xl mx-auto px-6 flex flex-wrap justify-center gap-6">
          {(
            [
              { icon: Lock, label: 'Data Encrypted in Transit' },
              { icon: Shield, label: 'No Data Sold to Third Parties' },
              { icon: UserCheck, label: 'You Control Your Data' },
              { icon: Eye, label: 'Transparent Practices' },
            ] satisfies Badge[]
          ).map((badge) => (
            <div
              key={badge.label}
              className="flex items-center gap-2 text-sm font-semibold text-[var(--body-text)]"
            >
              <badge.icon className="w-4 h-4 text-[var(--primary)]" />
              {badge.label}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-20">
        {/* Table of contents */}
        <div className="mb-16 p-6 bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-sm">
          <h2 className="text-sm font-black uppercase tracking-widest text-[var(--primary)] mb-4">
            Table of Contents
          </h2>
          <ol className="grid sm:grid-cols-2 gap-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="text-sm font-semibold text-[var(--body-text)] hover:text-[var(--primary)] transition-colors flex items-center gap-2 group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] flex-shrink-0 group-hover:scale-125 transition-transform" />
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </div>

        {/* Sections */}
        <div className="space-y-10">
          {SECTIONS.map((section) => (
            <div
              key={section.id}
              id={section.id}
              className="group scroll-mt-28 bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-8 shadow-sm hover:shadow-lg hover:border-[var(--primary)]/40 transition-all duration-300"
            >
              <div className="flex items-start gap-5 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-[var(--primary-soft)] flex items-center justify-center flex-shrink-0 group-hover:bg-[var(--primary)] transition-colors duration-300">
                  <section.icon className="w-6 h-6 text-[var(--primary)] group-hover:text-white transition-colors duration-300" />
                </div>
                <h2 className="text-2xl font-black text-[var(--foreground)] pt-2">
                  {section.title}
                </h2>
              </div>
              <div className="space-y-3">
                {section.content.map((para, i) => (
                  <p key={i} className="text-[var(--body-text)] leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 p-8 bg-[var(--primary-soft)] border border-[var(--border)] rounded-3xl text-center">
          <p className="text-[var(--primary)] font-semibold mb-2">Questions about your privacy?</p>
          <p className="text-[var(--body-text)] text-sm mb-5">
            Contact our privacy team at{' '}
            <a
              href="mailto:privacy@nextstep.lk"
              className="text-[var(--primary)] font-bold hover:underline"
            >
              privacy@nextstep.lk
            </a>
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/terms"
              className="inline-flex items-center gap-2 bg-[var(--primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--primary-hover)] transition-all text-sm"
            >
              <Scale className="w-4 h-4" />
              Terms &amp; Conditions
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)] px-6 py-2.5 rounded-full font-semibold hover:border-[var(--primary)] transition-all text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      <footer className="py-10 bg-[var(--surface-muted)] border-t border-[var(--border)] text-center">
        <p className="text-[var(--muted-foreground)] text-sm font-semibold">
          &copy; 2026 NextStep. &nbsp;·&nbsp;
          <Link href="/terms" className="hover:text-[var(--primary)] transition-colors">
            Terms
          </Link>
          &nbsp;·&nbsp;
          <Link href="/privacy" className="hover:text-[var(--primary)] transition-colors">
            Privacy
          </Link>
        </p>
      </footer>
    </div>
  );
}

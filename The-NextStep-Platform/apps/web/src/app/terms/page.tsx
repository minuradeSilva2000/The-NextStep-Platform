'use client';

import Link from 'next/link';
import type { ComponentType } from 'react';
import { ArrowLeft, FileText, Shield, AlertTriangle, Scale, Mail } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { BrandLogo } from '@/components/branding/BrandLogo';

const LAST_UPDATED = 'April 25, 2026';

interface Section {
  id: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  content: string[];
}

const SECTIONS = [
  {
    id: 'acceptance',
    icon: FileText,
    title: '1. Acceptance of Terms',
    content: [
      'By accessing or using the NextStep platform ("Service"), you confirm that you have read, understood, and agree to be bound by these Terms. If you do not agree, please do not use the Service.',
      'NextStep reserves the right to update these Terms at any time. Your continued use following any changes constitutes acceptance. We encourage you to review these Terms periodically.',
    ],
  },
  {
    id: 'eligibility',
    icon: Shield,
    title: '2. Eligibility & Account Registration',
    content: [
      'You must be at least 18 years of age to use NextStep. By registering, you represent that you meet this requirement.',
      'You agree to provide accurate, complete information and to keep your account credentials confidential. You are responsible for all activity under your account.',
      'NextStep reserves the right to suspend accounts that provide false information or violate these Terms.',
    ],
  },
  {
    id: 'use',
    icon: Scale,
    title: '3. Permitted & Prohibited Use',
    content: [
      'You agree to use the Service for lawful purposes only. The following are strictly prohibited:',
      '• Posting false, misleading, or fraudulent job listings or profiles.',
      '• Harassing, threatening, or intimidating other users.',
      '• Scraping or using automated tools to collect platform data without consent.',
      '• Uploading viruses, malware, or any malicious code.',
      '• Using the platform to advertise services unrelated to legitimate career opportunities.',
    ],
  },
  {
    id: 'content',
    icon: FileText,
    title: '4. User-Generated Content',
    content: [
      'By submitting content (job postings, CVs, messages, reviews), you grant NextStep a non-exclusive, royalty-free license to use, store, and display such content for operating the Service.',
      'You are solely responsible for your content. NextStep does not endorse user-generated content and reserves the right to remove content that violates these Terms.',
    ],
  },
  {
    id: 'payments',
    icon: Scale,
    title: '5. Payments & Subscriptions',
    content: [
      'Certain features require payment. All fees are in Sri Lankan Rupees (LKR) and are non-refundable except as required by law or stated in our Refund Policy.',
      'For subscriptions, you authorize recurring charges. You may cancel at any time; cancellation takes effect at the end of the billing period.',
      "NextStep may update pricing with 30 days' notice. We do not store full payment details on our servers.",
    ],
  },
  {
    id: 'ip',
    icon: Shield,
    title: '6. Intellectual Property',
    content: [
      'All NextStep platform content — logos, design, software, and text — is the exclusive property of NextStep and protected by intellectual property law.',
      'You are granted a limited, non-transferable license to use the Service. You may not reproduce, sell, or create derivative works from NextStep content without written consent.',
    ],
  },
  {
    id: 'disclaimer',
    icon: AlertTriangle,
    title: '7. Disclaimers & Limitation of Liability',
    content: [
      'The Service is provided "as is" without warranties of any kind. NextStep does not guarantee uninterrupted or error-free service.',
      'NextStep shall not be liable for indirect, incidental, or consequential damages arising from your use of the Service.',
      'NextStep does not verify the qualifications of consultants, companies, or job listings. Users should perform their own due diligence.',
    ],
  },
  {
    id: 'termination',
    icon: AlertTriangle,
    title: '8. Termination',
    content: [
      'NextStep may suspend or terminate your access at any time, with or without cause, including for breaches of these Terms.',
      'Upon termination, your right to use the Service ceases immediately. You may delete your account at any time via account settings.',
    ],
  },
  {
    id: 'governing',
    icon: Scale,
    title: '9. Governing Law',
    content: [
      'These Terms are governed by the laws of Sri Lanka. Any disputes shall be subject to the exclusive jurisdiction of the courts in Colombo, Sri Lanka.',
    ],
  },
  {
    id: 'contact',
    icon: Mail,
    title: '10. Contact Us',
    content: [
      'For questions about these Terms, please contact us:',
      '• Email: legal@nextstep.lk',
      '• Address: NextStep Platform, Colombo, Sri Lanka',
      'We aim to respond within 3–5 business days.',
    ],
  },
] satisfies Section[];

export default function TermsPage() {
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

      <div className="relative pt-28 pb-20 overflow-hidden bg-[var(--surface-muted)]">
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle, var(--border) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-[120px] opacity-20 bg-[var(--primary)] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--border)] px-4 py-1.5 rounded-full text-sm font-bold mb-6">
            <Scale className="w-4 h-4" />
            Legal Document
          </div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tight text-[var(--foreground)] mb-4">
            Terms &amp; Conditions
          </h1>
          <p className="text-lg text-[var(--body-text)] max-w-2xl mx-auto mb-6">
            Please read these terms carefully before using NextStep. By accessing our services, you
            agree to the following.
          </p>
          <span className="inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] bg-[var(--surface)] border border-[var(--border)] px-4 py-2 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-[var(--primary)] inline-block" />
            Last updated: {LAST_UPDATED}
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-20">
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
              <div className="space-y-3 ml-16">
                {section.content.map((para, i) => (
                  <p key={i} className="text-[var(--body-text)] leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 bg-[var(--primary-soft)] border border-[var(--border)] rounded-3xl text-center">
          <p className="text-[var(--primary)] font-semibold mb-2">
            Have questions about our Terms?
          </p>
          <p className="text-[var(--body-text)] text-sm mb-5">
            Reach out at{' '}
            <a
              href="mailto:legal@nextstep.lk"
              className="text-[var(--primary)] font-bold hover:underline"
            >
              legal@nextstep.lk
            </a>
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/privacy"
              className="inline-flex items-center gap-2 bg-[var(--primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--primary-hover)] transition-all text-sm"
            >
              <Shield className="w-4 h-4" />
              Privacy Policy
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

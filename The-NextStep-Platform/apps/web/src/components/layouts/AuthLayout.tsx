import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(79,124,90,0.1),transparent_30%),radial-gradient(circle_at_top_right,rgba(107,166,165,0.08),transparent_24%),linear-gradient(180deg,var(--background),var(--surface-muted))] text-[var(--foreground)]">
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-[var(--border)] bg-[rgba(255,255,255,0.75)] shadow-sm backdrop-blur-xl dark:bg-[rgba(15,21,18,0.82)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-2xl font-bold text-[var(--foreground)] transition-transform duration-300 hover:scale-105"
          >
            Next<span className="text-[var(--primary)]">Step</span>
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      <div className="pt-16">{children}</div>
    </div>
  );
}

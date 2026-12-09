import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* Simple Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link
            href="/"
            className="text-2xl font-bold text-gray-900 dark:text-white hover:scale-105 transition-transform duration-300"
          >
            Next<span className="text-emerald-600 dark:text-emerald-400">Step</span>
          </Link>
          <ThemeToggle />
        </div>
      </nav>

      {/* Content with padding to account for fixed navbar */}
      <div className="pt-16">{children}</div>
    </div>
  );
}

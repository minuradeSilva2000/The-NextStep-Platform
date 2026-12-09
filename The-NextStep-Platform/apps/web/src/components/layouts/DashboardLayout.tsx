'use client';

import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAuthStore } from '@/stores/authStore';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuthStore();
  const role = (user?.role || 'student') as 'student' | 'company' | 'consultant' | 'admin';
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(79,124,90,0.08),transparent_28%),radial-gradient(circle_at_top_right,rgba(107,166,165,0.08),transparent_24%),linear-gradient(180deg,var(--background),var(--surface-muted))] text-[var(--foreground)]">
      <Sidebar role={role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <Header onMenuToggle={() => setIsSidebarOpen((current) => !current)} />
      <main className="mt-16 min-h-[calc(100vh-4rem)] p-3 sm:p-4 md:p-6 lg:ml-64 lg:p-8">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Users,
  Calendar,
  MessageSquare,
  Bell,
  Settings,
  TrendingUp,
  Award,
  DollarSign,
  ClipboardList,
  Building2,
  UserCircle,
  ShoppingCart,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/branding/BrandLogo';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  role: 'student' | 'company' | 'consultant' | 'admin';
  isOpen: boolean;
  onClose: () => void;
}

const navigationByRole: Record<string, NavItem[]> = {
  student: [
    { label: 'Dashboard', href: '/student', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Find Jobs', href: '/jobs', icon: <Briefcase className="w-5 h-5" /> },
    { label: 'Campaigns', href: '/events', icon: <TrendingUp className="w-5 h-5" /> },
    {
      label: 'Campaign Orders',
      href: '/student/campaign-orders',
      icon: <ShoppingCart className="w-5 h-5" />,
    },
    { label: 'Notifications', href: '/notifications', icon: <Bell className="w-5 h-5" /> },
    { label: 'Profile', href: '/student/profile', icon: <UserCircle className="w-5 h-5" /> },
    { label: 'Notices', href: '/notices', icon: <Bell className="w-5 h-5" /> },
    { label: 'Complaints', href: '/complaints', icon: <MessageSquare className="w-5 h-5" /> },
    {
      label: 'My Applications',
      href: '/student/applications',
      icon: <FileText className="w-5 h-5" />,
    },
    {
      label: 'Appointments',
      href: '/student/appointments',
      icon: <Calendar className="w-5 h-5" />,
    },
    { label: 'CV Builder', href: '/student/cv', icon: <Award className="w-5 h-5" /> },
    { label: 'Freelance', href: '/freelance', icon: <DollarSign className="w-5 h-5" /> },
  ],
  company: [
    { label: 'Dashboard', href: '/company', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Notifications', href: '/notifications', icon: <Bell className="w-5 h-5" /> },
    { label: 'Jobs', href: '/company/jobs', icon: <Briefcase className="w-5 h-5" /> },
    { label: 'Notices', href: '/notices', icon: <Bell className="w-5 h-5" /> },
    {
      label: 'Freelance Projects',
      href: '/company/freelance',
      icon: <DollarSign className="w-5 h-5" />,
    },
    { label: 'Profile', href: '/company/profile', icon: <Building2 className="w-5 h-5" /> },
  ],
  consultant: [
    { label: 'Dashboard', href: '/consultant', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Notifications', href: '/notifications', icon: <Bell className="w-5 h-5" /> },
    { label: 'Notices', href: '/notices', icon: <Bell className="w-5 h-5" /> },
    {
      label: 'Appointments',
      href: '/consultant/appointments',
      icon: <Calendar className="w-5 h-5" />,
    },
    {
      label: 'Availability',
      href: '/consultant/availability',
      icon: <ClipboardList className="w-5 h-5" />,
    },
    { label: 'Profile', href: '/consultant/profile', icon: <UserCircle className="w-5 h-5" /> },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Notifications', href: '/notifications', icon: <Bell className="w-5 h-5" /> },
    { label: 'Notice Feed', href: '/notices', icon: <Bell className="w-5 h-5" /> },
    { label: 'Users', href: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { label: 'Jobs', href: '/admin/jobs/pending', icon: <Briefcase className="w-5 h-5" /> },
    {
      label: 'Companies',
      href: '/admin/companies/pending',
      icon: <Building2 className="w-5 h-5" />,
    },
    { label: 'Manage Notices', href: '/admin/notices', icon: <Bell className="w-5 h-5" /> },
    { label: 'Complaints', href: '/admin/complaints', icon: <MessageSquare className="w-5 h-5" /> },
    { label: 'Campaigns', href: '/admin/campaigns', icon: <TrendingUp className="w-5 h-5" /> },
  ],
};

export function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const navigation = navigationByRole[role] || [];

  return (
    <>
      <button
        type="button"
        aria-label="Close sidebar"
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-slate-900/40 transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`fixed left-0 top-0 z-50 h-screen w-64 border-r border-[var(--border)] bg-[var(--background)]/95 backdrop-blur-2xl transition-transform duration-200 ease-out lg:z-40 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-6">
            <Link href="/" className="flex items-center gap-2">
              <BrandLogo className="h-9 w-auto" width={320} height={92} />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="sidebar-nav flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`sidebar-menu-item flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                          : 'text-[var(--foreground)] hover:bg-[var(--surface-muted)]'
                      }`}
                      onClick={onClose}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Settings */}
          <div className="border-t border-[var(--border)] p-3">
            <Link
              href={`/${role}/settings`}
              className="sidebar-menu-item flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
              onClick={onClose}
            >
              <Settings className="w-5 h-5" />
              Settings
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Users, BarChart3, FileText, Bell, Settings } from 'lucide-react';

const adminMenuItems = [
  {
    href: '/admin',
    label: 'Dashboard',
    icon: BarChart3,
  },
  {
    href: '/admin/profile',
    label: 'My Profile',
    icon: User,
  },
  {
    href: '/admin/management',
    label: 'Admin Management',
    icon: Users,
  },
  {
    href: '/admin/users',
    label: 'User Management',
    icon: Users,
  },
  {
    href: '/admin/companies',
    label: 'Company Management',
    icon: FileText,
  },
  {
    href: '/admin/jobs',
    label: 'Job Management',
    icon: FileText,
  },
  {
    href: '/admin/notices',
    label: 'Notices',
    icon: Bell,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-2xl lg:flex">
      <nav className="sidebar-nav flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {adminMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href) && item.href !== '/admin';

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-menu-item
                flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors
                ${
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'text-[var(--foreground)] hover:bg-[var(--surface-muted)]'
                }
              `}
            >
              <Icon size={20} />
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--border)] p-4">
        <Link
          href="/admin/settings"
          className="sidebar-menu-item flex items-center gap-3 rounded-lg px-4 py-2.5 text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          <Settings size={20} />
          <span className="font-medium text-sm">Settings</span>
        </Link>
      </div>
    </aside>
  );
}

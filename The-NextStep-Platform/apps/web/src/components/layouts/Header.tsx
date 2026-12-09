'use client';

import { useState } from 'react';
import { Bell, Moon, Sun, LogOut, User, Settings, Menu } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import {
  useMarkNotificationAsRead,
  useNotificationStream,
  useNotifications,
  useUnreadNotificationCount,
} from '@/hooks/useNotifications';
import { useLogout } from '@/hooks/useLogout';
import { useTheme } from '@/contexts/ThemeContext';

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const logoutMutation = useLogout();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNoticePanel, setShowNoticePanel] = useState(false);
  const { toggleTheme } = useTheme();

  const { data: notificationFeed } = useNotifications({ page: 1, limit: 10, status: 'all' });
  const { data: unreadCount } = useUnreadNotificationCount();
  const markNotificationAsRead = useMarkNotificationAsRead();

  useNotificationStream(true);

  const handleLogout = () => {
    setShowUserMenu(false);
    logoutMutation.mutate();
  };

  const profilePathByRole: Record<string, string> = {
    student: '/student/profile',
    company: '/company/profile',
    consultant: '/consultant/profile',
    admin: '/admin/profile',
  };
  const profilePath = profilePathByRole[user?.role || 'student'] || '/student/profile';
  const settingsPath = `/${user?.role || 'student'}/settings`;

  return (
    <header className="fixed left-0 right-0 top-0 z-30 h-16 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-2xl lg:left-64">
      <div className="flex h-full items-center justify-between px-3 sm:px-4 md:px-6">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Open sidebar"
            onClick={onMenuToggle}
            className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h2 className="text-lg font-semibold capitalize text-[var(--foreground)]">
            {user?.role} Portal
          </h2>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-full p-2 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
            aria-label="Toggle theme"
          >
            <Sun className="hidden w-5 h-5 dark:block" />
            <Moon className="block w-5 h-5 dark:hidden" />
          </button>

          {/* Notices */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNoticePanel((prev) => !prev);
                setShowUserMenu(false);
              }}
              className="relative rounded-full p-2 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
              aria-label="Notices"
            >
              <Bell className="w-5 h-5" />
              {(unreadCount ?? 0) > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {(unreadCount ?? 0) > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {showNoticePanel && (
              <div className="absolute right-0 mt-2 w-[min(24rem,calc(100vw-1.5rem))] rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_70px_rgba(15,23,15,0.16)]">
                <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--foreground)]">Notifications</p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Unread: {unreadCount ?? 0}
                    </p>
                  </div>
                  <Link
                    href="/notifications"
                    className="text-xs font-medium text-[var(--primary)] hover:text-[var(--primary-hover)]"
                    onClick={() => setShowNoticePanel(false)}
                  >
                    View All
                  </Link>
                </div>

                <div className="max-h-96 overflow-y-auto">
                  {notificationFeed?.data?.length ? (
                    notificationFeed.data.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        className="w-full border-b border-[var(--border)] px-4 py-3 text-left hover:bg-[var(--surface-muted)]"
                        onClick={() => {
                          if (!notification.is_read) {
                            markNotificationAsRead.mutate(notification.id);
                          }
                          setShowNoticePanel(false);
                          router.push('/notifications');
                        }}
                      >
                        <div className="flex items-start gap-2">
                          {!notification.is_read && (
                            <span className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[var(--foreground)]">
                              {notification.title}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-[var(--muted-foreground)]">
                              {notification.message}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-8 text-center text-sm text-[var(--muted-foreground)]">
                      No notifications available.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNoticePanel(false);
              }}
              className="flex items-center gap-3 rounded-full px-3 py-2 hover:bg-[var(--surface-muted)]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {user?.email?.split('@')[0]}
                </p>
                <p className="text-xs capitalize text-[var(--muted-foreground)]">{user?.role}</p>
              </div>
            </button>

            {/* Dropdown */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_70px_rgba(15,23,15,0.16)]">
                <div className="p-2">
                  <Link
                    href={profilePath}
                    onClick={() => setShowUserMenu(false)}
                    className="mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                  <Link
                    href={settingsPath}
                    onClick={() => setShowUserMenu(false)}
                    className="mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  >
                    <Settings className="w-4 h-4" />
                    Account Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--danger)] hover:bg-rose-50 dark:hover:bg-rose-950/20"
                  >
                    <LogOut className="w-4 h-4" />
                    {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

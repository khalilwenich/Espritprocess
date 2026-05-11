import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { EspritLogo } from '@/components/shared/EspritLogo';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, FileText, Inbox, GraduationCap, CalendarDays,
  CreditCard, MessageSquare, Bell, Settings, Users, Building2,
  BarChart3, Shield, ChevronLeft, ChevronRight, Briefcase,
} from 'lucide-react';

interface NavItem {
  to: string;
  icon: typeof LayoutDashboard;
  label: string;
  roles?: string[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'nav.dashboard' },
  { to: '/procedures', icon: FileText, label: 'nav.procedures' },
  { to: '/instances', icon: Inbox, label: 'nav.myRequests' },
  { to: '/internships', icon: Briefcase, label: 'nav.internships' },
  { to: '/events', icon: CalendarDays, label: 'nav.events' },
  { to: '/finance', icon: CreditCard, label: 'nav.finance' },
  { to: '/messages', icon: MessageSquare, label: 'nav.messages' },
];

const adminItems: NavItem[] = [
  { to: '/admin/users', icon: Users, label: 'nav.users', roles: ['admin', 'director', 'admin_manager'] },
  { to: '/admin/departments', icon: Building2, label: 'nav.departments', roles: ['admin', 'director'] },
  { to: '/admin/analytics', icon: BarChart3, label: 'nav.analytics', roles: ['admin', 'director', 'admin_manager', 'pedagogical_manager'] },
  { to: '/admin/audit', icon: Shield, label: 'Audit', roles: ['admin'] },
];

export const Sidebar = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const location = useLocation();

  const canAccess = (item: NavItem) =>
    !item.roles || item.roles.includes(user?.role ?? '');

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col bg-card border-r border-border transition-all duration-300 shadow-sm',
        sidebarOpen ? 'w-64' : 'w-16'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-16 border-b border-border px-4 gap-3', !sidebarOpen && 'justify-center px-2')}>
        {sidebarOpen ? (
          <EspritLogo className="h-8 w-auto" />
        ) : (
          <div className="w-8 h-8 esprit-gradient rounded-lg flex items-center justify-center text-white font-bold text-sm">
            E
          </div>
        )}
      </div>

      {/* Main nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2" aria-label="Navigation principale">
        <ul className="space-y-1" role="list">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors group',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    !sidebarOpen && 'justify-center px-2'
                  )
                }
                title={!sidebarOpen ? t(item.label) : undefined}
                aria-label={t(item.label)}
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {sidebarOpen && <span className="truncate">{t(item.label)}</span>}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Admin section */}
        {adminItems.some(canAccess) && (
          <>
            {sidebarOpen && (
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mt-6 mb-2">
                {t('nav.admin')}
              </p>
            )}
            {!sidebarOpen && <div className="my-4 border-t border-border mx-2" />}
            <ul className="space-y-1" role="list">
              {adminItems.filter(canAccess).map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        !sidebarOpen && 'justify-center px-2'
                      )
                    }
                    title={!sidebarOpen ? t(item.label) : undefined}
                    aria-label={t(item.label)}
                  >
                    <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    {sidebarOpen && <span className="truncate">{t(item.label)}</span>}
                  </NavLink>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      {/* Settings */}
      <div className={cn('border-t border-border p-2', !sidebarOpen && 'flex justify-center')}>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors w-full',
              isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              !sidebarOpen && 'justify-center px-2 w-auto'
            )
          }
          title={!sidebarOpen ? t('nav.settings') : undefined}
        >
          <Settings className="h-5 w-5 shrink-0" />
          {sidebarOpen && <span>{t('nav.settings')}</span>}
        </NavLink>
      </div>

      {/* Collapse button */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-20 bg-background border border-border rounded-full p-0.5 shadow-sm hover:bg-muted transition-colors"
        aria-label={sidebarOpen ? 'Réduire le menu' : 'Développer le menu'}
      >
        {sidebarOpen ? (
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
    </aside>
  );
};

import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { changeLanguage } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { Bell, Moon, Sun, Search, MessageSquareText, LogOut, User, Settings } from 'lucide-react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';

export const Topbar = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { darkMode, toggleDarkMode, setAiChatOpen, sidebarOpen } = useUIStore();

  const { data: notifCount } = useQuery({
    queryKey: ['notif-count'],
    queryFn: () => api.get('/notifications/count').then((r) => r.data.data.count as number),
    refetchInterval: 30000,
  });

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Logout even if API call fails
    }
    logout();
    navigate('/login');
    toast.success('Déconnexion réussie');
  };

  const langs: Array<{ code: 'fr' | 'ar' | 'en'; label: string }> = [
    { code: 'fr', label: 'FR' },
    { code: 'ar', label: 'ع' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 flex items-center h-16 bg-background/80 backdrop-blur-md border-b border-border px-4 gap-3 transition-all duration-300',
        sidebarOpen ? 'left-64' : 'left-16'
      )}
    >
      {/* Search */}
      <button
        className="flex items-center gap-2 text-sm text-muted-foreground bg-muted hover:bg-muted/80 rounded-xl px-3 py-2 transition-colors flex-1 max-w-xs"
        onClick={() => navigate('/procedures')}
        aria-label="Rechercher une procédure"
      >
        <Search className="h-4 w-4" />
        <span>{t('common.search')} une procédure...</span>
      </button>

      <div className="flex items-center gap-2 ml-auto">
        {/* Language switcher */}
        <div className="flex items-center bg-muted rounded-lg p-0.5">
          {langs.map(({ code, label }) => (
            <button
              key={code}
              onClick={() => changeLanguage(code)}
              className={cn(
                'text-xs font-medium px-2 py-1 rounded-md transition-colors',
                i18n.language === code
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-label={`Changer la langue en ${label}`}
              aria-pressed={i18n.language === code}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Dark mode */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground"
          aria-label={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* AI Chat */}
        <button
          onClick={() => setAiChatOpen(true)}
          className="p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground"
          aria-label="Ouvrir l'assistant IA"
          title="Assistant ESPRIT"
        >
          <MessageSquareText className="h-5 w-5" />
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-xl hover:bg-muted transition-colors text-muted-foreground"
          aria-label={`Notifications${notifCount ? ` (${notifCount} non lues)` : ''}`}
        >
          <Bell className="h-5 w-5" />
          {notifCount != null && notifCount > 0 && (
            <span className="absolute top-1 right-1 h-4 w-4 bg-esprit-red text-white text-[9px] font-bold rounded-full flex items-center justify-center">
              {notifCount > 9 ? '9+' : notifCount}
            </span>
          )}
        </button>

        {/* Profile menu */}
        <div className="relative group">
          <button
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-muted transition-colors"
            aria-label="Menu utilisateur"
            aria-haspopup="true"
          >
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-semibold">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium leading-none">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t(`roles.${user?.role}`, { defaultValue: user?.role })}</p>
            </div>
          </button>

          {/* Dropdown */}
          <div className="absolute right-0 top-full mt-1 w-48 bg-card border border-border rounded-xl shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors"
            >
              <User className="h-4 w-4 text-muted-foreground" />
              {t('nav.profile')}
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors"
            >
              <Settings className="h-4 w-4 text-muted-foreground" />
              {t('nav.settings')}
            </button>
            <div className="border-t border-border my-1" />
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              {t('nav.logout')}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

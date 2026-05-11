import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { AIChat } from '@/features/ai/AIChat';
import { cn } from '@/lib/utils';

export const AppLayout = () => {
  const { isAuthenticated } = useAuthStore();
  const { sidebarOpen } = useUIStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar />

      <main
        className={cn(
          'transition-all duration-300 pt-16',
          sidebarOpen ? 'ml-64' : 'ml-16'
        )}
      >
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
          <Outlet />
        </div>
      </main>

      <AIChat />
    </div>
  );
};

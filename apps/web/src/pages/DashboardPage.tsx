import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { KpiCard } from '@/components/shared/KpiCard';
import { ProcedureCard } from '@/components/shared/ProcedureCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate, formatRelative } from '@/lib/utils';
import api from '@/lib/api';
import { FileText, Inbox, Clock, CheckCircle, ArrowRight, CalendarDays, CreditCard } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const DashboardPage = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const { data: instancesData } = useQuery({
    queryKey: ['instances', 'dashboard'],
    queryFn: () => api.get('/instances?limit=5').then((r) => r.data),
  });

  const { data: proceduresData } = useQuery({
    queryKey: ['procedures', 'dashboard'],
    queryFn: () => api.get('/procedures?limit=6&status=published').then((r) => r.data),
  });

  const { data: eventsData } = useQuery({
    queryKey: ['events', 'dashboard'],
    queryFn: () => api.get('/events?limit=3').then((r) => r.data).catch(() => ({ data: [] })),
  });

  const instances = instancesData?.data ?? [];
  const procedures = proceduresData?.data ?? [];
  const events = eventsData?.data ?? [];

  const inProgress = instances.filter((i: { status: string }) => i.status === 'in_progress').length;
  const awaiting = instances.filter((i: { status: string }) => i.status === 'awaiting_approval').length;
  const completed = instances.filter((i: { status: string }) => i.status === 'completed').length;

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold">
          {t('dashboard.welcome')}, {user?.firstName} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          {new Date().toLocaleDateString(i18n.language === 'fr' ? 'fr-TN' : 'en-US', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          title="Demandes en cours"
          value={inProgress}
          icon={Clock}
          color="blue"
          subtitle="Nécessitent votre attention"
        />
        <KpiCard
          title="En attente d'approbation"
          value={awaiting}
          icon={Inbox}
          color="amber"
        />
        <KpiCard
          title="Complétées"
          value={completed}
          icon={CheckCircle}
          color="green"
        />
        <KpiCard
          title="Procédures disponibles"
          value={proceduresData?.meta?.total ?? 0}
          icon={FileText}
          color="red"
        />
      </div>

      {/* Quick actions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">{t('dashboard.quickActions')}</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Nouvelle demande', icon: FileText, to: '/procedures', color: 'bg-red-50 hover:bg-red-100 text-esprit-red border-red-100' },
            { label: 'Mes demandes', icon: Inbox, to: '/instances', color: 'bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-100' },
            { label: 'Événements', icon: CalendarDays, to: '/events', color: 'bg-amber-50 hover:bg-amber-100 text-amber-600 border-amber-100' },
            { label: 'Finance', icon: CreditCard, to: '/finance', color: 'bg-green-50 hover:bg-green-100 text-green-600 border-green-100' },
          ].map(({ label, icon: Icon, to, color }) => (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-colors ${color}`}
            >
              <Icon className="h-6 w-6" />
              <span className="text-sm font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Recent instances */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">{t('dashboard.recentActivity')}</h2>
            <Link to="/instances" className="text-sm text-primary hover:underline flex items-center gap-1">
              {t('common.seeAll')} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {instances.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8 bg-muted rounded-2xl">
                {t('common.noData')}
              </p>
            ) : (
              instances.map((inst: {
                _id: string;
                procedure: { title: string };
                status: string;
                updatedAt: string;
                currentStepOrder: number;
              }) => (
                <div
                  key={inst._id}
                  onClick={() => navigate(`/instances/${inst._id}`)}
                  className="flex items-center gap-4 p-4 bg-card border border-border rounded-2xl hover:shadow-sm transition-all cursor-pointer group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                      {inst.procedure?.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Étape {inst.currentStepOrder} · {formatRelative(inst.updatedAt, i18n.language)}
                    </p>
                  </div>
                  <StatusBadge status={inst.status} />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming events */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg">{t('events.title')}</h2>
            <Link to="/events" className="text-sm text-primary hover:underline flex items-center gap-1">
              {t('common.seeAll')} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8 bg-muted rounded-2xl">
                {t('common.noData')}
              </p>
            ) : (
              events.map((evt: {
                _id: string;
                title: string;
                startDate: string;
                location: string;
                type: string;
              }) => (
                <div
                  key={evt._id}
                  className="p-4 bg-card border border-border rounded-2xl"
                >
                  <p className="font-medium text-sm">{evt.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDate(evt.startDate)} · {evt.location}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent procedures */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">{t('procedures.catalog')}</h2>
          <Link to="/procedures" className="text-sm text-primary hover:underline flex items-center gap-1">
            {t('common.seeAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {procedures.map((proc: Parameters<typeof ProcedureCard>[0]['procedure']) => (
            <ProcedureCard key={proc._id} procedure={proc} />
          ))}
        </div>
      </div>
    </div>
  );
};

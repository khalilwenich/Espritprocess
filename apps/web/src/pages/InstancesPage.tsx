import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '@/components/shared/StatusBadge';
import api from '@/lib/api';
import { formatDate, formatRelative } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { Loader2, Inbox } from 'lucide-react';

const STATUSES = ['', 'in_progress', 'awaiting_approval', 'completed', 'rejected', 'cancelled'];

export const InstancesPage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['instances', { status, page }],
    queryFn: () =>
      api.get('/instances', { params: { status: status || undefined, page, limit: 15 } })
        .then((r) => r.data),
  });

  const instances = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('instances.title')}</h1>
        <p className="text-muted-foreground mt-1">Suivez l'avancement de toutes vos demandes</p>
      </div>

      {/* Status tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrer par statut">
        {STATUSES.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={status === s}
            onClick={() => { setStatus(s); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              status === s
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {s ? t(`instances.${s}`) : 'Toutes'}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16" aria-live="polite" aria-label="Chargement">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : instances.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 text-center bg-muted rounded-2xl" aria-live="polite">
          <Inbox className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {instances.map((inst: {
            _id: string;
            procedure: { title: string; category: string; department: { name: string } };
            status: string;
            currentStepOrder: number;
            initiatedBy: { firstName: string; lastName: string };
            dueDate?: string;
            updatedAt: string;
          }) => (
            <div
              key={inst._id}
              onClick={() => navigate(`/instances/${inst._id}`)}
              className="flex items-center gap-4 p-5 bg-card border border-border rounded-2xl hover:shadow-sm transition-all cursor-pointer group"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/instances/${inst._id}`)}
              aria-label={`Demande : ${inst.procedure?.title}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={inst.status} />
                  <span className="text-xs text-muted-foreground">
                    {inst.procedure?.department?.name}
                  </span>
                </div>
                <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                  {inst.procedure?.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Étape {inst.currentStepOrder} · Initié par {inst.initiatedBy?.firstName} {inst.initiatedBy?.lastName}
                  {' · '}Mis à jour {formatRelative(inst.updatedAt, i18n.language)}
                </p>
              </div>
              {inst.dueDate && (
                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">Échéance</p>
                  <p className="text-sm font-medium">{formatDate(inst.dueDate)}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-xl border border-border hover:bg-muted disabled:opacity-50 text-sm"
          >
            {t('common.previous')}
          </button>
          <span className="px-4 py-2 text-sm text-muted-foreground">
            {page} / {meta.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            disabled={page === meta.totalPages}
            className="px-4 py-2 rounded-xl border border-border hover:bg-muted disabled:opacity-50 text-sm"
          >
            {t('common.next')}
          </button>
        </div>
      )}
    </div>
  );
};

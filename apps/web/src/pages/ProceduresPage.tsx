import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ProcedureCard } from '@/components/shared/ProcedureCard';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Search, Filter, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = ['', 'discipline', 'enrollment', 'rh', 'internship', 'documents', 'finance', 'logistics', 'events'];

export const ProceduresPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['procedures', { search, category, page }],
    queryFn: () =>
      api.get('/procedures', {
        params: { search: search || undefined, category: category || undefined, page, limit: 12 },
      }).then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  const initiateMutation = useMutation({
    mutationFn: (id: string) => api.post(`/procedures/${id}/initiate`),
    onSuccess: (res) => {
      toast.success('Procédure initiée avec succès');
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      navigate(`/instances/${res.data.data._id}`);
    },
    onError: (err: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(err.response?.data?.error?.message ?? t('common.error'));
    },
  });

  const procedures = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('procedures.catalog')}</h1>
        <p className="text-muted-foreground mt-1">
          Trouvez et initiez les procédures administratives d'ESPRIT
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Rechercher une procédure..."
            className="w-full pl-9 pr-4 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
            aria-label="Rechercher une procédure"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="pl-9 pr-8 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background appearance-none"
            aria-label="Filtrer par catégorie"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : 'Toutes catégories'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16" aria-live="polite" aria-label="Chargement">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : procedures.length === 0 ? (
        <div className="text-center py-16 bg-muted rounded-2xl" aria-live="polite">
          <p className="text-muted-foreground">{t('common.noResults')}</p>
          <p className="text-sm text-muted-foreground mt-1">
            Essayez d'autres mots-clés ou catégories
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {meta?.total ?? procedures.length} procédure{(meta?.total ?? procedures.length) > 1 ? 's' : ''} trouvée{(meta?.total ?? procedures.length) > 1 ? 's' : ''}
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {procedures.map((proc: Parameters<typeof ProcedureCard>[0]['procedure']) => (
              <ProcedureCard
                key={proc._id}
                procedure={proc}
                onInitiate={(id) => initiateMutation.mutate(id)}
              />
            ))}
          </div>
        </>
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2" role="navigation" aria-label="Pagination">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-xl border border-border hover:bg-muted disabled:opacity-50 transition-colors"
            aria-label="Page précédente"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm text-muted-foreground">
            {t('common.page')} {page} {t('common.of')} {meta.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            disabled={page === meta.totalPages}
            className="p-2 rounded-xl border border-border hover:bg-muted disabled:opacity-50 transition-colors"
            aria-label="Page suivante"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

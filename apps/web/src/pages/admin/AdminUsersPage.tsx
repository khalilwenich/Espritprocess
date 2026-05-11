import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RoleBadge } from '@/components/shared/RoleBadge';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Search, UserX, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const ROLES = ['', 'student', 'parent', 'teacher', 'pedagogical_manager', 'admin_manager', 'director', 'supplier', 'admin'];

export const AdminUsersPage = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', { search, role, page }],
    queryFn: () =>
      api.get('/users', { params: { search: search || undefined, role: role || undefined, page, limit: 20 } })
        .then((r) => r.data),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/users/${id}/deactivate`),
    onSuccess: () => {
      toast.success('Utilisateur désactivé');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  const users = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.users')}</h1>
        <p className="text-muted-foreground mt-1">Gérez tous les comptes utilisateurs</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Rechercher par nom, email..."
            className="w-full pl-9 pr-4 py-2.5 border border-input rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
          />
        </div>
        <select
          value={role}
          onChange={(e) => { setRole(e.target.value); setPage(1); }}
          className="border border-input rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r ? t(`roles.${r}`) : 'Tous les rôles'}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted text-left">
                <th className="px-4 py-3 font-medium">Utilisateur</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">Département</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u: {
                _id: string;
                firstName: string;
                lastName: string;
                email: string;
                role: string;
                department?: { name: string };
                isActive: boolean;
                studentId?: string;
              }) => (
                <tr key={u._id} className="border-t border-border hover:bg-muted/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                    {u.studentId && <p className="text-xs text-muted-foreground">{u.studentId}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {u.department?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={u.isActive ? 'published' : 'archived'} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => deactivateMutation.mutate(u._id)}
                      disabled={!u.isActive || deactivateMutation.isPending}
                      className="p-1.5 hover:bg-destructive/10 hover:text-destructive rounded-lg transition-colors disabled:opacity-30"
                      title="Désactiver"
                    >
                      <UserX className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-xl border border-border hover:bg-muted disabled:opacity-50">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm text-muted-foreground">{page} / {meta.totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))} disabled={page === meta.totalPages} className="p-2 rounded-xl border border-border hover:bg-muted disabled:opacity-50">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

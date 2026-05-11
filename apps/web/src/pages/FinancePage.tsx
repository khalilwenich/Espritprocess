import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate, formatCurrency } from '@/lib/utils';
import api from '@/lib/api';
import { CreditCard, Loader2 } from 'lucide-react';

export const FinancePage = () => {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['finance'],
    queryFn: () => api.get('/finance').then((r) => r.data).catch(() => ({ data: [] })),
  });

  const records = data?.data ?? [];
  const totalPending = records
    .filter((r: { status: string; amount: number }) => r.status === 'pending')
    .reduce((sum: number, r: { amount: number }) => sum + r.amount, 0);
  const totalOverdue = records
    .filter((r: { status: string; amount: number }) => r.status === 'overdue')
    .reduce((sum: number, r: { amount: number }) => sum + r.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('finance.title')}</h1>
        <p className="text-muted-foreground mt-1">Suivez vos paiements et factures</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
          <p className="text-sm text-amber-700 font-medium">En attente</p>
          <p className="text-2xl font-bold text-amber-800">{formatCurrency(totalPending)}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-2xl p-4">
          <p className="text-sm text-red-700 font-medium">En retard</p>
          <p className="text-2xl font-bold text-red-800">{formatCurrency(totalOverdue)}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-2xl p-4">
          <p className="text-sm text-green-700 font-medium">Total factures</p>
          <p className="text-2xl font-bold text-green-800">{records.length}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 text-center bg-muted rounded-2xl">
          <CreditCard className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-sm" role="table">
            <thead>
              <tr className="bg-muted text-left" role="row">
                <th className="px-4 py-3 font-medium" scope="col">Référence</th>
                <th className="px-4 py-3 font-medium" scope="col">Type</th>
                <th className="px-4 py-3 font-medium" scope="col">Montant</th>
                <th className="px-4 py-3 font-medium" scope="col">Échéance</th>
                <th className="px-4 py-3 font-medium" scope="col">Statut</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec: {
                _id: string;
                reference: string;
                type: string;
                amount: number;
                currency: string;
                dueDate: string;
                status: string;
              }) => (
                <tr key={rec._id} className="border-t border-border hover:bg-muted/50 transition-colors" role="row">
                  <td className="px-4 py-3 font-mono text-xs">{rec.reference}</td>
                  <td className="px-4 py-3">{t(`finance.${rec.type}`)}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(rec.amount)}</td>
                  <td className="px-4 py-3">{formatDate(rec.dueDate)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={rec.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

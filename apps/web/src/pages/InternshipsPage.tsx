import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { StatusBadge } from '@/components/shared/StatusBadge';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Briefcase, Loader2 } from 'lucide-react';

export const InternshipsPage = () => {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['internships'],
    queryFn: () => api.get('/internships').then((r) => r.data).catch(() => ({ data: [] })),
  });

  const internships = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('internships.title')}</h1>
        <p className="text-muted-foreground mt-1">Gérez vos stages et évaluations</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : internships.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 text-center bg-muted rounded-2xl">
          <Briefcase className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {internships.map((intern: {
            _id: string;
            title: string;
            company: { supplierProfile?: { companyName: string } };
            student: { firstName: string; lastName: string };
            type: string;
            status: string;
            startDate: string;
            endDate: string;
          }) => (
            <div key={intern._id} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold">{intern.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {intern.company?.supplierProfile?.companyName ?? 'Entreprise'}
                  </p>
                </div>
                <StatusBadge status={intern.status} />
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>{t(`internships.${intern.type}`)}</p>
                <p>{formatDate(intern.startDate)} → {formatDate(intern.endDate)}</p>
                <p>
                  {intern.student?.firstName} {intern.student?.lastName}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

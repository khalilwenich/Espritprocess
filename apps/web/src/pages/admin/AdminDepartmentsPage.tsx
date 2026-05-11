import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Building2, Loader2, Users } from 'lucide-react';

export const AdminDepartmentsPage = () => {
  const { t } = useTranslation();

  const { data, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/departments').then((r) => r.data),
  });

  const departments = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.departments')}</h1>
        <p className="text-muted-foreground mt-1">Vue d'ensemble des départements ESPRIT</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept: {
            _id: string;
            name: string;
            code: string;
            description: string;
            head?: { firstName: string; lastName: string };
            members: string[];
          }) => (
            <div key={dept._id} className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{dept.name}</h3>
                  <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">{dept.code}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{dept.description}</p>
              <div className="space-y-1.5 text-xs text-muted-foreground">
                {dept.head && (
                  <p>Chef : {dept.head.firstName} {dept.head.lastName}</p>
                )}
                <p className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {dept.members?.length ?? 0} membres
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

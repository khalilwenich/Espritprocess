import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { KpiCard } from '@/components/shared/KpiCard';
import api from '@/lib/api';
import { FileText, Users, CheckCircle, Clock, BarChart3, Loader2 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#C8102E', '#1F2937', '#F59E0B', '#10B981', '#6366F1', '#EC4899'];

export const AnalyticsPage = () => {
  const { t } = useTranslation();

  const { data: statsData, isLoading } = useQuery({
    queryKey: ['analytics'],
    queryFn: async () => {
      const [instances, procedures, users] = await Promise.all([
        api.get('/instances?limit=100').then((r) => r.data),
        api.get('/procedures?limit=100').then((r) => r.data),
        api.get('/users?limit=100').then((r) => r.data).catch(() => ({ data: [], meta: { total: 0 } })),
      ]);
      return { instances, procedures, users };
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const instances = statsData?.instances?.data ?? [];
  const procedures = statsData?.procedures?.data ?? [];
  const users = statsData?.users?.data ?? [];

  const statusCount = ['in_progress', 'awaiting_approval', 'completed', 'rejected', 'cancelled'].map((s) => ({
    name: t(`instances.${s}`),
    value: instances.filter((i: { status: string }) => i.status === s).length,
  }));

  const completionRate = instances.length > 0
    ? Math.round((instances.filter((i: { status: string }) => i.status === 'completed').length / instances.length) * 100)
    : 0;

  const proceduresByDept = procedures.reduce((acc: Record<string, number>, p: { department?: { name: string } }) => {
    const deptName = p.department?.name ?? 'Autre';
    acc[deptName] = (acc[deptName] ?? 0) + 1;
    return acc;
  }, {});

  const deptChartData = Object.entries(proceduresByDept).map(([name, count]) => ({ name, count }));

  const roleCount = users.reduce((acc: Record<string, number>, u: { role: string }) => {
    acc[u.role] = (acc[u.role] ?? 0) + 1;
    return acc;
  }, {});

  const roleChartData = Object.entries(roleCount).map(([name, value]) => ({
    name: t(`roles.${name}`),
    value,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.analytics')}</h1>
        <p className="text-muted-foreground mt-1">Tableau de bord analytique global</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          title="Procédures publiées"
          value={procedures.filter((p: { status: string }) => p.status === 'published').length}
          icon={FileText}
          color="red"
        />
        <KpiCard
          title="Demandes totales"
          value={instances.length}
          icon={BarChart3}
          color="blue"
        />
        <KpiCard
          title="Taux de complétion"
          value={`${completionRate}%`}
          icon={CheckCircle}
          color="green"
        />
        <KpiCard
          title="Utilisateurs actifs"
          value={statsData?.users?.meta?.total ?? users.length}
          icon={Users}
          color="purple"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Instance status distribution */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Distribution des statuts</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusCount} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {statusCount.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Procedures by department */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Procédures par département</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={deptChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#C8102E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Users by role */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Utilisateurs par rôle</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={roleChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
              <Tooltip />
              <Bar dataKey="value" fill="#1F2937" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Instance timeline */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-semibold mb-4">Résumé</h2>
          <div className="space-y-4">
            {statusCount.filter((s) => s.value > 0).map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span>{s.name}</span>
                    <span className="font-medium">{s.value}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${instances.length > 0 ? (s.value / instances.length) * 100 : 0}%`,
                        background: COLORS[i % COLORS.length],
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

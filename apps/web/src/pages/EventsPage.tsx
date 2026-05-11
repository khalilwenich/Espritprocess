import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatusBadge } from '@/components/shared/StatusBadge';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import { CalendarDays, MapPin, Users, Loader2 } from 'lucide-react';

export const EventsPage = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => api.get('/events').then((r) => r.data).catch(() => ({ data: [] })),
  });

  const registerMutation = useMutation({
    mutationFn: (eventId: string) => api.post(`/events/${eventId}/register`),
    onSuccess: () => {
      toast.success('Inscription réussie');
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
    onError: () => toast.error(t('common.error')),
  });

  const events = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('events.title')}</h1>
        <p className="text-muted-foreground mt-1">Inscrivez-vous aux événements ESPRIT</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 text-center bg-muted rounded-2xl">
          <CalendarDays className="h-10 w-10 text-muted-foreground" />
          <p className="text-muted-foreground">{t('common.noData')}</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((evt: {
            _id: string;
            title: string;
            description: string;
            type: string;
            status: string;
            startDate: string;
            endDate: string;
            location: string;
            capacity: number;
            registeredAttendees: string[];
          }) => (
            <div key={evt._id} className="bg-card border border-border rounded-2xl p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <StatusBadge status={evt.status} />
                <span className="text-xs text-muted-foreground">{t(`events.${evt.type}`)}</span>
              </div>
              <h3 className="font-semibold mb-2">{evt.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{evt.description}</p>
              <div className="space-y-1.5 text-xs text-muted-foreground mt-auto">
                <p className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(evt.startDate)}
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {evt.location}
                </p>
                <p className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {evt.registeredAttendees?.length ?? 0} / {evt.capacity} inscrits
                </p>
              </div>
              {evt.status === 'open_registration' && (
                <button
                  onClick={() => registerMutation.mutate(evt._id)}
                  disabled={registerMutation.isPending}
                  className="mt-4 w-full bg-primary text-primary-foreground py-2 rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {t('events.register')}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

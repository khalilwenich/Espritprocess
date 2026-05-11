import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { RoleBadge } from '@/components/shared/RoleBadge';
import { TimelineItem } from '@/components/shared/TimelineItem';
import { formatDate } from '@/lib/utils';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle, XCircle, ChevronRight, AlertTriangle, Loader2 } from 'lucide-react';

export const InstanceDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['instance', id],
    queryFn: () => api.get(`/instances/${id}`).then((r) => r.data.data),
    enabled: !!id,
  });

  const advanceMutation = useMutation({
    mutationFn: (payload: { action: string; comment?: string; branchDecision?: number }) =>
      api.post(`/instances/${id}/advance`, payload),
    onSuccess: () => {
      toast.success('Demande avancée avec succès');
      queryClient.invalidateQueries({ queryKey: ['instance', id] });
      queryClient.invalidateQueries({ queryKey: ['instances'] });
      setComment('');
      setSelectedBranch(null);
    },
    onError: (err: { response?: { data?: { error?: { message?: string } } } }) => {
      toast.error(err.response?.data?.error?.message ?? t('common.error'));
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) return null;

  const instance = data;
  const procedure = instance.procedure;
  const steps = procedure?.steps?.sort((a: { order: number }, b: { order: number }) => a.order - b.order) ?? [];
  const currentStep = steps.find((s: { order: number }) => s.order === instance.currentStepOrder);
  const isActive = ['in_progress', 'awaiting_approval'].includes(instance.status);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl hover:bg-muted transition-colors"
          aria-label="Retour"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold truncate">{procedure?.title}</h1>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={instance.status} />
            <span className="text-sm text-muted-foreground">
              Initié le {formatDate(instance.createdAt)}
            </span>
            {instance.dueDate && (
              <span className="text-sm text-amber-600">
                · Échéance : {formatDate(instance.dueDate)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current step */}
          {currentStep && isActive && (
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                  {currentStep.order}
                </div>
                <div>
                  <h2 className="font-semibold">{currentStep.title}</h2>
                  <p className="text-xs text-muted-foreground">{currentStep.description}</p>
                </div>
              </div>

              {/* Decision branches */}
              {currentStep.actionType === 'decision' && currentStep.decisionBranches && (
                <div className="space-y-2 mb-4">
                  <p className="text-sm font-medium text-muted-foreground">Choisissez une branche :</p>
                  {currentStep.decisionBranches.map((branch: { nextStepOrder: number; label: string; condition: string }) => (
                    <button
                      key={branch.nextStepOrder}
                      onClick={() => setSelectedBranch(branch.nextStepOrder)}
                      className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border-2 transition-colors ${
                        selectedBranch === branch.nextStepOrder
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-muted-foreground'
                      }`}
                    >
                      <ChevronRight className="h-4 w-4 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{branch.label}</p>
                        <p className="text-xs text-muted-foreground">{branch.condition}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Comment */}
              <div className="mb-4">
                <label className="text-sm font-medium block mb-1.5">
                  {t('instances.comment')} (optionnel)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="w-full border border-input rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none bg-background"
                  placeholder="Ajoutez un commentaire..."
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    advanceMutation.mutate({
                      action: currentStep.actionType === 'decision' ? 'decide' : 'approve',
                      comment: comment || undefined,
                      branchDecision: selectedBranch ?? undefined,
                    })
                  }
                  disabled={
                    advanceMutation.isPending ||
                    (currentStep.actionType === 'decision' && selectedBranch === null)
                  }
                  className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {advanceMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  {currentStep.actionType === 'decision' ? 'Confirmer la décision' : 'Valider'}
                </button>

                {!confirmReject ? (
                  <button
                    onClick={() => setConfirmReject(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-destructive text-destructive hover:bg-destructive/10 font-medium transition-colors"
                  >
                    <XCircle className="h-4 w-4" />
                    {t('instances.reject')}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      advanceMutation.mutate({ action: 'reject', comment: comment || 'Demande rejetée' });
                      setConfirmReject(false);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 font-medium transition-colors"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Confirmer le rejet
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-semibold mb-4">{t('instances.history')}</h2>
            {instance.history.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('common.noData')}</p>
            ) : (
              <div>
                {instance.history.map((entry: Parameters<typeof TimelineItem>[0]['entry'], i: number) => (
                  <TimelineItem
                    key={i}
                    entry={entry}
                    isLast={i === instance.history.length - 1}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          {/* Procedure steps overview */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <h3 className="font-semibold text-sm mb-3">Progression</h3>
            <div className="space-y-2">
              {steps.map((step: { order: number; title: string; actorRole: string }) => (
                <div
                  key={step.order}
                  className={`flex items-center gap-3 p-2.5 rounded-xl text-sm ${
                    step.order < instance.currentStepOrder
                      ? 'text-muted-foreground'
                      : step.order === instance.currentStepOrder
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground/60'
                  }`}
                >
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    step.order < instance.currentStepOrder
                      ? 'bg-green-100 text-green-600'
                      : step.order === instance.currentStepOrder
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {step.order < instance.currentStepOrder ? '✓' : step.order}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate">{step.title}</p>
                    <RoleBadge role={step.actorRole} className="mt-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Meta */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <h3 className="font-semibold text-sm">Informations</h3>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Initié par</p>
                <p className="font-medium">
                  {instance.initiatedBy?.firstName} {instance.initiatedBy?.lastName}
                </p>
              </div>
              {instance.subject && (
                <div>
                  <p className="text-muted-foreground text-xs">Concernant</p>
                  <p className="font-medium">
                    {instance.subject?.firstName} {instance.subject?.lastName}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground text-xs">Participants</p>
                <p className="font-medium">{instance.participants?.length ?? 0} personnes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

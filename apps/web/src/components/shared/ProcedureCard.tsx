import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Clock, Tag, Users } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { cn, truncate } from '@/lib/utils';

interface Procedure {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  status: string;
  tags: string[];
  steps: Array<{ order: number }>;
  department: { name: string; code: string };
  applicableRoles: string[];
  version: number;
}

interface Props {
  procedure: Procedure;
  onInitiate?: (id: string) => void;
  className?: string;
}

export const ProcedureCard = ({ procedure, onInitiate, className }: Props) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'group bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer',
        className
      )}
      onClick={() => navigate(`/procedures/${procedure._id}`)}
      role="article"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/procedures/${procedure._id}`)}
      aria-label={`Procédure : ${procedure.title}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <StatusBadge status={procedure.status} />
            <span className="text-xs text-muted-foreground px-2 py-0.5 bg-muted rounded-full">
              {procedure.department?.code}
            </span>
          </div>
          <h3 className="font-semibold text-base group-hover:text-primary transition-colors line-clamp-2">
            {procedure.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {truncate(procedure.description, 120)}
          </p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 mt-1 transition-colors" />
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {procedure.steps.length} {t('procedures.steps').toLowerCase()}
        </span>
        <span className="flex items-center gap-1">
          <Users className="h-3 w-3" />
          {procedure.applicableRoles.length} rôles
        </span>
      </div>

      {procedure.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {procedure.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-muted rounded-full text-xs"
            >
              <Tag className="h-2.5 w-2.5" />
              {tag}
            </span>
          ))}
          {procedure.tags.length > 4 && (
            <span className="px-2 py-0.5 bg-muted rounded-full text-xs text-muted-foreground">
              +{procedure.tags.length - 4}
            </span>
          )}
        </div>
      )}

      {onInitiate && procedure.status === 'published' && (
        <button
          className="mt-4 w-full flex items-center justify-center gap-2 py-2 px-4 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onInitiate(procedure._id);
          }}
        >
          {t('procedures.initiate')}
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

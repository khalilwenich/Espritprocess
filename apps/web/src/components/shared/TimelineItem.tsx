import { cn, formatRelative } from '@/lib/utils';
import { CheckCircle, Clock, XCircle, AlertCircle, FileText, MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface HistoryEntry {
  stepOrder: number;
  actorId?: { firstName: string; lastName: string; role: string };
  action: string;
  comment?: string;
  attachments?: string[];
  timestamp: string;
}

interface Props {
  entry: HistoryEntry;
  isLast?: boolean;
  className?: string;
}

const actionIcons: Record<string, typeof CheckCircle> = {
  approve: CheckCircle,
  reject: XCircle,
  cancel: XCircle,
  submit: FileText,
  comment: MessageSquare,
  default: Clock,
};

const actionColors: Record<string, string> = {
  approve: 'text-green-500 bg-green-50',
  complete: 'text-green-500 bg-green-50',
  reject: 'text-red-500 bg-red-50',
  cancel: 'text-gray-500 bg-gray-50',
  submit: 'text-blue-500 bg-blue-50',
  default: 'text-amber-500 bg-amber-50',
};

export const TimelineItem = ({ entry, isLast = false, className }: Props) => {
  const { i18n } = useTranslation();
  const Icon = actionIcons[entry.action] ?? actionIcons.default;
  const color = actionColors[entry.action] ?? actionColors.default;

  return (
    <div className={cn('flex gap-4', className)}>
      <div className="flex flex-col items-center">
        <div className={cn('p-1.5 rounded-full shrink-0', color)}>
          <Icon className="h-4 w-4" />
        </div>
        {!isLast && <div className="w-0.5 bg-border flex-1 mt-2 mb-0" />}
      </div>

      <div className={cn('pb-6 flex-1 min-w-0', isLast && 'pb-0')}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-medium">
              {entry.actorId
                ? `${entry.actorId.firstName} ${entry.actorId.lastName}`
                : 'Système'}
            </p>
            <p className="text-xs text-muted-foreground capitalize">{entry.action}</p>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">
            {formatRelative(entry.timestamp, i18n.language)}
          </span>
        </div>
        {entry.comment && (
          <p className="text-sm text-muted-foreground mt-2 p-3 bg-muted rounded-xl">
            {entry.comment}
          </p>
        )}
        {entry.attachments && entry.attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {entry.attachments.map((att, i) => (
              <a
                key={i}
                href={att}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary underline"
              >
                Pièce jointe {i + 1}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

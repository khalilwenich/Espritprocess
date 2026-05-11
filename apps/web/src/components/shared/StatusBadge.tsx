import { cn, statusColors } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface Props {
  status: string;
  className?: string;
}

export const StatusBadge = ({ status, className }: Props) => {
  const { t } = useTranslation();
  const color = statusColors[status as keyof typeof statusColors] ?? 'bg-gray-100 text-gray-600';

  const label =
    t(`instances.${status}`, { defaultValue: '' }) ||
    t(`procedures.${status}`, { defaultValue: '' }) ||
    t(`finance.${status}`, { defaultValue: '' }) ||
    status;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        color,
        className
      )}
    >
      {label}
    </span>
  );
};

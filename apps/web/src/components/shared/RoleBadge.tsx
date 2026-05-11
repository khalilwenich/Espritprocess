import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

const roleColors: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700',
  director: 'bg-indigo-100 text-indigo-700',
  admin_manager: 'bg-blue-100 text-blue-700',
  pedagogical_manager: 'bg-cyan-100 text-cyan-700',
  teacher: 'bg-teal-100 text-teal-700',
  student: 'bg-green-100 text-green-700',
  parent: 'bg-orange-100 text-orange-700',
  supplier: 'bg-amber-100 text-amber-700',
};

interface Props {
  role: string;
  className?: string;
}

export const RoleBadge = ({ role, className }: Props) => {
  const { t } = useTranslation();
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        roleColors[role] ?? 'bg-gray-100 text-gray-600',
        className
      )}
    >
      {t(`roles.${role}`, { defaultValue: role })}
    </span>
  );
};

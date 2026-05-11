import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'red' | 'blue' | 'green' | 'amber' | 'purple';
  trend?: { value: number; label: string };
}

const colorClasses = {
  red: 'bg-red-50 text-esprit-red border-red-100',
  blue: 'bg-blue-50 text-blue-600 border-blue-100',
  green: 'bg-green-50 text-green-600 border-green-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
};

const iconColorClasses = {
  red: 'bg-esprit-red text-white',
  blue: 'bg-blue-600 text-white',
  green: 'bg-green-600 text-white',
  amber: 'bg-amber-500 text-white',
  purple: 'bg-purple-600 text-white',
};

export const KpiCard = ({ title, value, subtitle, icon: Icon, color = 'red', trend }: Props) => {
  return (
    <div className={cn('rounded-2xl border p-6 flex gap-4 items-start shadow-sm', colorClasses[color])}>
      <div className={cn('p-3 rounded-xl shrink-0', iconColorClasses[color])}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-muted-foreground truncate">{title}</p>
        <p className="text-2xl font-bold mt-0.5">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        {trend && (
          <p className={cn('text-xs mt-1 font-medium', trend.value >= 0 ? 'text-green-600' : 'text-red-600')}>
            {trend.value >= 0 ? '+' : ''}{trend.value}% {trend.label}
          </p>
        )}
      </div>
    </div>
  );
};

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';
import { fr, ar, enUS } from 'date-fns/locale';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const locales = { fr, ar, en: enUS };

export const formatDate = (date: string | Date, lang = 'fr', fmt = 'dd/MM/yyyy') =>
  format(new Date(date), fmt, { locale: locales[lang as keyof typeof locales] ?? fr });

export const formatRelative = (date: string | Date, lang = 'fr') =>
  formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: locales[lang as keyof typeof locales] ?? fr,
  });

export const formatCurrency = (amount: number, currency = 'TND') =>
  new Intl.NumberFormat('fr-TN', { style: 'currency', currency }).format(amount);

export const statusColors = {
  in_progress: 'bg-blue-100 text-blue-700',
  awaiting_approval: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-600',
  draft: 'bg-slate-100 text-slate-600',
  published: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-orange-100 text-orange-700',
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
} as const;

export const roleLabels: Record<string, string> = {
  student: 'Étudiant',
  parent: 'Parent',
  teacher: 'Enseignant',
  pedagogical_manager: 'Responsable pédagogique',
  admin_manager: 'Responsable administratif',
  director: 'Directeur',
  supplier: 'Fournisseur',
  admin: 'Administrateur',
};

export const truncate = (str: string, length = 80) =>
  str.length > length ? `${str.slice(0, length)}…` : str;

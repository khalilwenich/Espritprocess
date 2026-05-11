import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { RoleBadge } from '@/components/shared/RoleBadge';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { User, Phone, Mail, Globe, Loader2 } from 'lucide-react';

const profileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().optional(),
  preferredLanguage: z.enum(['fr', 'ar', 'en']),
});

type ProfileForm = z.infer<typeof profileSchema>;

export const ProfilePage = () => {
  const { t } = useTranslation();
  const { user, updateUser } = useAuthStore();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phone: user?.phone ?? '',
      preferredLanguage: user?.preferredLanguage ?? 'fr',
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    try {
      const res = await api.patch('/users/me', data);
      updateUser(res.data.data);
      toast.success('Profil mis à jour');
    } catch {
      toast.error(t('common.error'));
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('nav.profile')}</h1>
        <p className="text-muted-foreground mt-1">Gérez vos informations personnelles</p>
      </div>

      {/* Avatar */}
      <div className="flex items-center gap-4 bg-card border border-border rounded-2xl p-6">
        <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-bold">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <h2 className="font-semibold text-lg">{user?.firstName} {user?.lastName}</h2>
          <div className="flex items-center gap-2 mt-1">
            <RoleBadge role={user?.role ?? ''} />
            {user?.studentId && (
              <span className="text-xs text-muted-foreground">{user.studentId}</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">{user?.email}</p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h2 className="font-semibold mb-4">Informations personnelles</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium block mb-1.5">{t('auth.firstName')}</label>
              <input
                {...register('firstName')}
                className="w-full border border-input rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
              />
              {errors.firstName && <p className="text-destructive text-xs mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium block mb-1.5">{t('auth.lastName')}</label>
              <input
                {...register('lastName')}
                className="w-full border border-input rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
              />
              {errors.lastName && <p className="text-destructive text-xs mt-1">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5">{t('common.phone')}</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                {...register('phone')}
                placeholder="+216XXXXXXXX"
                className="w-full pl-9 border border-input rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1.5">Langue préférée</label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <select
                {...register('preferredLanguage')}
                className="w-full pl-9 border border-input rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background appearance-none"
              >
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-70 transition-colors"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('common.save')}
          </button>
        </form>
      </div>
    </div>
  );
};

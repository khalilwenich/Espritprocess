import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [showPwd, setShowPwd] = useState(false);
  const [requires2FA, setRequires2FA] = useState(false);
  const [userId2FA, setUserId2FA] = useState<string>();
  const [totpCode, setTotpCode] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await api.post('/auth/login', data);
      const { user, accessToken, requires2FA: needs2FA, userId } = res.data.data;

      if (needs2FA) {
        setRequires2FA(true);
        setUserId2FA(userId);
        return;
      }

      setAuth(user, accessToken);
      toast.success(`Bienvenue, ${user.firstName} !`);
      navigate('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string } } } };
      toast.error(error.response?.data?.error?.message ?? 'Identifiants incorrects');
    }
  };

  const handle2FA = async () => {
    try {
      const res = await api.post('/auth/2fa/verify', { userId: userId2FA, token: totpCode });
      const { user, accessToken } = res.data.data;
      setAuth(user, accessToken);
      toast.success(`Bienvenue, ${user.firstName} !`);
      navigate('/dashboard');
    } catch {
      toast.error('Code 2FA invalide');
    }
  };

  if (requires2FA) {
    return (
      <div className="max-w-sm mx-auto w-full">
        <h1 className="text-2xl font-bold mb-2">{t('auth.twoFactor')}</h1>
        <p className="text-muted-foreground text-sm mb-6">{t('auth.twoFactorHelp')}</p>
        <input
          type="text"
          maxLength={6}
          value={totpCode}
          onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
          className="w-full border border-input rounded-xl px-4 py-3 text-center text-2xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-ring mb-4"
          placeholder="000000"
          aria-label="Code de vérification 2FA"
        />
        <button
          onClick={handle2FA}
          disabled={totpCode.length !== 6}
          className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {t('common.confirm')}
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{t('auth.loginTitle')}</h1>
        <p className="text-muted-foreground text-sm mt-2">{t('auth.loginSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="text-sm font-medium block mb-1.5">
            {t('auth.email')}
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email')}
            className="w-full border border-input rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
            placeholder="vous@esprit.tn"
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <p id="email-error" className="text-destructive text-xs mt-1" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="text-sm font-medium">
              {t('auth.password')}
            </label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              {t('auth.forgotPassword')}
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPwd ? 'text' : 'password'}
              autoComplete="current-password"
              {...register('password')}
              className="w-full border border-input rounded-xl px-4 py-3 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
              placeholder="••••••••••"
              aria-describedby={errors.password ? 'pwd-error' : undefined}
              aria-invalid={!!errors.password}
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p id="pwd-error" className="text-destructive text-xs mt-1" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-70 transition-colors flex items-center justify-center gap-2"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {t('auth.loginButton')}
        </button>
      </form>

      <div className="mt-6 p-4 bg-muted rounded-xl text-xs text-muted-foreground">
        <p className="font-semibold mb-1">Comptes de démonstration</p>
        <p>admin@esprit.tn / Esprit2026!</p>
        <p>etudiant1@esprit.tn / Esprit2026!</p>
        <p>directeur@esprit.tn / Esprit2026!</p>
      </div>
    </div>
  );
};

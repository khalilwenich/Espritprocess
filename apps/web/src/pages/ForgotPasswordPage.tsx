import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Loader2, ArrowLeft, CheckCircle } from 'lucide-react';

export const ForgotPasswordPage = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-sm mx-auto w-full text-center">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold">{t('auth.resetLinkSent')}</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Si votre email existe dans notre système, vous recevrez un lien de réinitialisation.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex items-center gap-2 text-primary hover:underline text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{t('auth.forgotPasswordTitle')}</h1>
        <p className="text-muted-foreground text-sm mt-2">{t('auth.forgotPasswordSubtitle')}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="text-sm font-medium block mb-1.5">
            {t('auth.email')}
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-input rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring bg-background"
            placeholder="vous@esprit.tn"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !email}
          className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-medium hover:bg-primary/90 disabled:opacity-70 transition-colors flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Envoyer le lien
        </button>
      </form>

      <Link
        to="/login"
        className="mt-4 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('auth.hasAccount')}
      </Link>
    </div>
  );
};

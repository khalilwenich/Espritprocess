import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="text-8xl font-black text-esprit-red">404</div>
      <div>
        <h1 className="text-2xl font-bold">{t('errors.notFound')}</h1>
        <p className="text-muted-foreground mt-2">La page que vous cherchez n'existe pas.</p>
      </div>
      <div className="flex gap-3">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors"
        >
          <Home className="h-4 w-4" />
          Accueil
        </Link>
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 border border-border px-6 py-3 rounded-xl font-medium hover:bg-muted transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </button>
      </div>
    </div>
  );
};

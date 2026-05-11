import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { EspritLogo } from '@/components/shared/EspritLogo';

export const AuthLayout = () => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left — branding panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#C8102E] to-[#6B0018] text-white p-12">
        <EspritLogo className="h-10 w-auto brightness-0 invert" white />

        <div>
          <h1 className="text-4xl font-bold leading-tight">
            Bienvenue sur<br />ESPRIT Procedure Hub
          </h1>
          <p className="mt-4 text-white/80 text-lg leading-relaxed">
            Centralisez toutes vos procédures administratives. Suivez vos demandes en temps réel, collaborez avec vos collègues et obtenez une aide intelligente 24h/24.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { value: '10 000+', label: 'Étudiants' },
              { value: '15+', label: 'Procédures' },
              { value: '5', label: 'Départements' },
            ].map(({ value, label }) => (
              <div key={label} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center">
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm text-white/70 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/50">
          © {new Date().getFullYear()} ESPRIT — École Supérieure Privée d'Ingénierie et de Technologies. Tous droits réservés.
        </p>
      </div>

      {/* Right — form */}
      <div className="flex flex-col justify-center px-6 sm:px-12 lg:px-16">
        <div className="mb-8 lg:hidden">
          <EspritLogo className="h-8 w-auto" />
        </div>
        <Outlet />
      </div>
    </div>
  );
};

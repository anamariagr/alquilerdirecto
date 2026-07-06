import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
import { authService } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';

const options = [
  { value: 'own_property', label: 'Quiero publicar mi propiedad', icon: '🏠' },
  { value: 'rent', label: 'Estoy buscando para alquilar', icon: '🔎' },
  { value: 'both', label: 'Ambas cosas', icon: '🔁' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const [goal, setGoal] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleFinish = async (selected) => {
    if (isSaving) return;
    setIsSaving(true);
    setGoal(selected);

    try {
      await authService.completeOnboarding({ goal: selected });
      await checkAuth();
      toast.success('¡Perfil configurado exitosamente!');
      navigate(selected === 'rent' ? '/propiedades' : '/dashboard');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'No se pudo guardar tu perfil. Intenta de nuevo.'
      );
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-200px)] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <h1 className="text-2xl font-bold text-primary mb-2">¿Qué querés hacer en AlquilerDirecto?</h1>
          <p className="text-text-secondary mb-6">Podés cambiar esto más adelante desde tu perfil.</p>

          <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleFinish(option.value)}
                disabled={isSaving}
                className={`p-4 rounded-xl border-2 text-left transition-all relative disabled:opacity-50 ${
                  goal === option.value
                    ? 'border-accent bg-accent/10'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-3xl mb-2 block">{option.icon}</span>
                <span className="font-medium">{option.label}</span>
                {goal === option.value && (
                  <Check className="w-5 h-5 text-accent absolute top-3 right-3" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

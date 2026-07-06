import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../stores/authStore';
import api from '../../services/api';

export default function SettingsPage() {
  const { user, checkAuth } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await api.put('/user/settings', { name, phone });
      await checkAuth();
      toast.success('Perfil actualizado');
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar el perfil');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-bold text-primary mb-6">Configuración</h1>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Teléfono (WhatsApp)</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-field"
            placeholder="+54 9 11 1234 5678"
          />
          <p className="text-xs text-gray-400 mt-1">
            Lo usamos para avisarte por WhatsApp cuando alguien consulta por tu propiedad o aparece algo nuevo en tus búsquedas guardadas.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
          <input value={user?.email || ''} disabled className="input-field bg-gray-50 text-gray-400" />
        </div>
        <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-50">
          {isSaving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  );
}

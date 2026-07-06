import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Search, CheckCircle } from 'lucide-react';
import { adminPropertyService, adminUserService } from '../../services/api';
import PropertyFormFields, { initialPropertyForm, buildPropertyPayload } from '../../components/properties/PropertyFormFields';

export default function AdminCreatePropertyPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initialPropertyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('');
  const [owner, setOwner] = useState(null);
  const [searchingOwner, setSearchingOwner] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSearchOwner = async () => {
    if (!ownerEmail.trim()) return;
    setSearchingOwner(true);
    setOwner(null);
    try {
      const res = await adminUserService.index({ search: ownerEmail.trim() });
      const match = res.data.data.find((u) => u.email.toLowerCase() === ownerEmail.trim().toLowerCase());
      if (match) {
        setOwner(match);
      } else {
        toast.error('No se encontró ningún usuario con ese email. Tiene que estar registrado primero.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo buscar el usuario');
    } finally {
      setSearchingOwner(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await adminPropertyService.store({
        ...buildPropertyPayload(form),
        owner_id: owner?.id,
      });
      toast.success('Propiedad creada y publicada');
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo crear la propiedad.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-primary mb-6">Agregar propiedad</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-3">
          <h2 className="font-semibold text-primary">Propietario</h2>
          <p className="text-sm text-gray-500">
            Buscá al propietario por email. Si lo dejás vacío, la propiedad queda a tu nombre.
          </p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="email@propietario.com"
              value={ownerEmail}
              onChange={(e) => { setOwnerEmail(e.target.value); setOwner(null); }}
              className="input-field flex-1"
            />
            <button type="button" onClick={handleSearchOwner} disabled={searchingOwner} className="btn-outline px-4 flex items-center gap-2 disabled:opacity-50">
              <Search className="w-4 h-4" /> Buscar
            </button>
          </div>
          {owner && (
            <p className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">
              <CheckCircle className="w-4 h-4" /> {owner.name} ({owner.email})
            </p>
          )}
        </div>

        <PropertyFormFields form={form} set={set} setForm={setForm} />

        <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-50">
          {isSaving ? 'Guardando...' : 'Crear propiedad'}
        </button>
      </form>
    </div>
  );
}

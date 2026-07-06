import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Check, X, Ban, Home, Plus } from 'lucide-react';
import { adminPropertyService } from '../../services/api';

const STATUS_TABS = [
  { value: 'pending', label: 'Pendientes' },
  { value: 'active', label: 'Activas' },
  { value: 'rejected', label: 'Rechazadas' },
  { value: 'suspended', label: 'Suspendidas' },
];

export default function AdminPropertiesView() {
  const [status, setStatus] = useState('pending');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-properties', status],
    queryFn: () => adminPropertyService.index({ status }).then((res) => res.data),
  });

  const properties = data?.data || [];

  const act = async (action, id) => {
    try {
      await adminPropertyService[action](id);
      toast.success('Listo');
      queryClient.invalidateQueries({ queryKey: ['admin-properties'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Moderación de propiedades</h1>
        <Link to="/admin/properties/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Agregar propiedad
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setStatus(t.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              status === t.value ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : properties.length === 0 ? (
        <div className="card text-center py-12">
          <Home className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No hay propiedades en este estado.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((property) => (
            <div key={property.id} className="card flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {property.images?.[0] ? (
                    <img src={property.images[0]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Home className="w-6 h-6 text-gray-300" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-primary truncate">{property.address}</p>
                  <p className="text-sm text-gray-500 truncate">
                    {property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city} · {property.owner?.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {status !== 'active' && (
                  <button onClick={() => act('approve', property.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Aprobar">
                    <Check className="w-5 h-5" />
                  </button>
                )}
                {status !== 'rejected' && (
                  <button onClick={() => act('reject', property.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg" title="Rechazar">
                    <X className="w-5 h-5" />
                  </button>
                )}
                {status === 'active' && (
                  <button onClick={() => act('suspend', property.id)} className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg" title="Suspender">
                    <Ban className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

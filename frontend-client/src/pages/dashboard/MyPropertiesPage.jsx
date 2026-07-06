import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Trash2, Home } from 'lucide-react';
import { propertyService } from '../../services/api';

const STATUS_LABELS = {
  draft: { label: 'Borrador', className: 'bg-gray-100 text-gray-600' },
  pending: { label: 'En revisión', className: 'bg-yellow-100 text-yellow-700' },
  active: { label: 'Activa', className: 'bg-green-100 text-green-700' },
  rejected: { label: 'Rechazada', className: 'bg-red-100 text-red-700' },
  suspended: { label: 'Suspendida', className: 'bg-red-100 text-red-700' },
};

export default function MyPropertiesPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-properties'],
    queryFn: () => propertyService.myProperties().then((res) => res.data),
  });

  const properties = data?.data || [];

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta propiedad? Esta acción no se puede deshacer.')) return;
    try {
      await propertyService.destroy(id);
      toast.success('Propiedad eliminada');
      queryClient.invalidateQueries({ queryKey: ['my-properties'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo eliminar');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Mis propiedades</h1>
        <Link to="/dashboard/properties/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Publicar propiedad
        </Link>
      </div>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : properties.length === 0 ? (
        <div className="card text-center py-12">
          <Home className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-4">Todavía no publicaste ninguna propiedad.</p>
          <Link to="/dashboard/properties/new" className="btn-primary inline-block">Publicar mi primera propiedad</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {properties.map((property) => {
            const status = STATUS_LABELS[property.status] || STATUS_LABELS.pending;
            return (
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
                      {property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${status.className}`}>
                    {status.label}
                  </span>
                  <button
                    onClick={() => handleDelete(property.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

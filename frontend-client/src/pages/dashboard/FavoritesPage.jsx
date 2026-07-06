import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Heart } from 'lucide-react';
import { favoriteService } from '../../services/api';
import PropertyCard from '../../components/properties/PropertyCard';

export default function FavoritesPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoriteService.index().then((res) => res.data.data),
  });

  const properties = data || [];

  const handleToggle = async (propertyId) => {
    try {
      await favoriteService.remove(propertyId);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar favoritos');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Mis favoritos</h1>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : properties.length === 0 ? (
        <div className="card text-center py-12">
          <Heart className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Todavía no guardaste ninguna propiedad como favorita.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite
              onToggleFavorite={handleToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

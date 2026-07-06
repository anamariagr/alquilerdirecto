import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Building2, Heart, MessageSquare } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { propertyService, favoriteService } from '../../services/api';

export default function DashboardPage() {
  const { user, isPropertyOwner } = useAuthStore();

  const { data: properties } = useQuery({
    queryKey: ['my-properties'],
    queryFn: () => propertyService.myProperties().then((res) => res.data.data),
    enabled: isPropertyOwner(),
  });

  const { data: favorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoriteService.index().then((res) => res.data.data),
    enabled: !isPropertyOwner(),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">
        Hola, {user?.name?.split(' ')[0] || 'Usuario'}
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
        {isPropertyOwner() ? (
          <Link to="/dashboard/properties" className="card flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">{properties?.length ?? '—'}</p>
              <p className="text-sm text-gray-500">Propiedades publicadas</p>
            </div>
          </Link>
        ) : (
          <Link to="/dashboard/favorites" className="card flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">{favorites?.length ?? '—'}</p>
              <p className="text-sm text-gray-500">Propiedades favoritas</p>
            </div>
          </Link>
        )}

        <Link to="/dashboard/messages" className="card flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">Mensajes</p>
            <p className="text-sm text-gray-500">Con propietarios e interesados</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

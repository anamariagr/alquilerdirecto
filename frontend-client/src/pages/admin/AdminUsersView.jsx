import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Search, MessageSquareOff, MessageSquare } from 'lucide-react';
import { adminUserService } from '../../services/api';

export default function AdminUsersView() {
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminUserService.index({ search: search || undefined }).then((res) => res.data),
  });

  const users = data?.data || [];

  const toggleMessaging = async (user) => {
    try {
      await (user.messaging_enabled ? adminUserService.disableMessaging(user.id) : adminUserService.enableMessaging(user.id));
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Usuarios</h1>

      <div className="relative max-w-sm mb-6">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o email"
          className="input-field pl-9"
        />
      </div>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : (
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium text-primary truncate">{user.name}</p>
                <p className="text-sm text-gray-500 truncate">{user.email} · {user.roles.join(', ')}</p>
              </div>
              <button
                onClick={() => toggleMessaging(user)}
                className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg flex-shrink-0 ${
                  user.messaging_enabled ? 'text-gray-600 hover:bg-gray-100' : 'text-red-600 bg-red-50'
                }`}
                title={user.messaging_enabled ? 'Deshabilitar mensajería' : 'Habilitar mensajería'}
              >
                {user.messaging_enabled ? <MessageSquare className="w-4 h-4" /> : <MessageSquareOff className="w-4 h-4" />}
                {user.messaging_enabled ? 'Mensajería activa' : 'Mensajería deshabilitada'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

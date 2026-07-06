import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Newspaper, RefreshCw, Trash2, Pencil, ExternalLink } from 'lucide-react';
import { adminBlogService } from '../../services/api';

export default function AdminBlogView() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: () => adminBlogService.index().then((res) => res.data),
  });

  const posts = data?.data || [];

  const handleRegenerate = async (id) => {
    try {
      await adminBlogService.regenerate(id);
      toast.success('Artículo regenerado');
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo regenerar');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este artículo? La próxima propiedad activa en ese barrio va a generar uno nuevo.')) return;
    try {
      await adminBlogService.destroy(id);
      toast.success('Artículo eliminado');
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo eliminar');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-1">Blog de barrios</h1>
      <p className="text-gray-500 mb-6">
        Se generan automáticamente cuando se activa la primera propiedad de un barrio. Podés editarlos, regenerarlos o eliminarlos.
      </p>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : posts.length === 0 ? (
        <div className="card text-center py-12">
          <Newspaper className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Todavía no se generó ningún artículo.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <div key={post.id} className="card flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {post.cover_image ? (
                    <img src={post.cover_image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Newspaper className="w-6 h-6 text-gray-300" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-primary truncate">{post.title}</p>
                  <p className="text-sm text-gray-500 truncate">
                    {post.neighborhood}{post.city ? `, ${post.city}` : ''} ·{' '}
                    <span className={post.status === 'published' ? 'text-green-600' : 'text-gray-400'}>
                      {post.status === 'published' ? 'Publicado' : 'Borrador'}
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <a
                  href={`/blog/${post.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-gray-400 hover:text-primary transition-colors"
                  title="Ver en el sitio"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <Link
                  to={`/admin/blog/${post.id}/edit`}
                  className="p-2 text-gray-400 hover:text-primary transition-colors"
                  title="Editar"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => handleRegenerate(post.id)}
                  className="p-2 text-gray-400 hover:text-primary transition-colors"
                  title="Regenerar contenido"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Eliminar"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

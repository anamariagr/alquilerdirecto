import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { adminBlogService } from '../../services/api';

export default function AdminBlogEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const { data: post, isLoading } = useQuery({
    queryKey: ['admin-blog-post', id],
    queryFn: () => adminBlogService.show(id).then((res) => res.data.data),
  });

  useEffect(() => {
    if (post) {
      setForm({
        title: post.title,
        excerpt: post.excerpt || '',
        content: post.content,
        status: post.status,
      });
    }
  }, [post]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await adminBlogService.update(id, form);
      toast.success('Artículo actualizado');
      queryClient.invalidateQueries({ queryKey: ['admin-blog'] });
      navigate('/admin/blog');
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo guardar');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !form) {
    return <p className="text-gray-400">Cargando...</p>;
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-primary mb-1">Editar artículo</h1>
      <p className="text-gray-500 mb-6">{post.neighborhood}{post.city ? `, ${post.city}` : ''}</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Título</label>
            <input required value={form.title} onChange={(e) => set('title', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Extracto</label>
            <input value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Contenido</label>
            <textarea
              required
              rows={12}
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)} className="input-field">
              <option value="published">Publicado</option>
              <option value="draft">Borrador</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-50">
            {isSaving ? 'Guardando...' : 'Guardar cambios'}
          </button>
          <button type="button" onClick={() => navigate('/admin/blog')} className="btn-outline">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

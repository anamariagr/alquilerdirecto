import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Trash2, Pencil, ArrowUp, ArrowDown, Image as ImageIcon, LayoutGrid } from 'lucide-react';
import { adminHomepageService } from '../../services/api';
import { SingleImageUploader } from '../../components/forms/ImageUploader';

const BANNER_POSITIONS = [
  { value: 'hero', label: 'Hero (arriba de todo)' },
  { value: 'between_sections', label: 'Entre secciones' },
  { value: 'sidebar', label: 'Barra lateral' },
  { value: 'popup', label: 'Popup / Modal' },
];

const AUDIENCES = [
  { value: 'all', label: 'Todos' },
  { value: 'property_owner', label: 'Propietarios' },
  { value: 'client', label: 'Interesados' },
];

const SECTION_TYPES = [
  { value: 'featured_properties', label: 'Propiedades destacadas' },
  { value: 'areas', label: 'Barrios destacados' },
  { value: 'banner', label: 'Banner promocional' },
  { value: 'testimonials', label: 'Testimonios' },
  { value: 'newsletter', label: 'Llamado a la acción' },
  { value: 'custom_html', label: 'HTML personalizado' },
];

const emptyBanner = {
  title: '', subtitle: '', media_type: 'image', media_url: '', link_url: '', link_text: '',
  position: 'hero', target_audience: 'all', is_active: true, starts_at: '', expires_at: '',
};

const emptySection = {
  name: '', type: 'featured_properties', title: '', subtitle: '', columns: 3,
  background_color: '#ffffff', is_active: true, limit: 8, image_url: '', link_url: '', link_text: '', html: '',
};

function BannersTab() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-homepage-banners'],
    queryFn: () => adminHomepageService.banners().then((res) => res.data.data),
  });

  const banners = data || [];

  const startNew = () => setEditing({ ...emptyBanner });
  const startEdit = (b) => setEditing({ ...b, starts_at: b.starts_at?.slice(0, 10) || '', expires_at: b.expires_at?.slice(0, 10) || '' });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing.id) {
        await adminHomepageService.updateBanner(editing.id, editing);
      } else {
        await adminHomepageService.createBanner(editing);
      }
      toast.success('Banner guardado');
      queryClient.invalidateQueries({ queryKey: ['admin-homepage-banners'] });
      setEditing(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo guardar el banner');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este banner?')) return;
    await adminHomepageService.deleteBanner(id);
    queryClient.invalidateQueries({ queryKey: ['admin-homepage-banners'] });
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="card space-y-4 max-w-xl">
        <h2 className="font-semibold text-primary">{editing.id ? 'Editar banner' : 'Nuevo banner'}</h2>
        <input required placeholder="Título" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="input-field" />
        <input placeholder="Subtítulo" value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} className="input-field" />
        <SingleImageUploader
          label="Imagen"
          value={editing.media_url}
          onChange={(url) => setEditing({ ...editing, media_url: url })}
          aspectClass="aspect-video"
        />
        <div className="grid grid-cols-2 gap-4">
          <select value={editing.position} onChange={(e) => setEditing({ ...editing, position: e.target.value })} className="input-field">
            {BANNER_POSITIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <select value={editing.target_audience} onChange={(e) => setEditing({ ...editing, target_audience: e.target.value })} className="input-field">
            {AUDIENCES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input placeholder="Link (ej: /propiedades)" value={editing.link_url} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} className="input-field" />
          <input placeholder="Texto del botón" value={editing.link_text} onChange={(e) => setEditing({ ...editing, link_text: e.target.value })} className="input-field" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-500">Empieza (opcional)</label>
            <input type="date" value={editing.starts_at} onChange={(e) => setEditing({ ...editing, starts_at: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="text-sm text-gray-500">Termina (opcional)</label>
            <input type="date" value={editing.expires_at} onChange={(e) => setEditing({ ...editing, expires_at: e.target.value })} className="input-field" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
          Activo
        </label>
        <div className="flex gap-3">
          <button type="submit" className="btn-primary">Guardar</button>
          <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <button onClick={startNew} className="btn-primary flex items-center gap-2 mb-6">
        <Plus className="w-4 h-4" /> Nuevo banner
      </button>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : banners.length === 0 ? (
        <div className="card text-center py-12">
          <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Todavía no hay banners.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {banners.map((b) => (
            <div key={b.id} className="card flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {b.media_url && <img src={b.media_url} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-primary truncate">{b.title}</p>
                  <p className="text-sm text-gray-500">
                    {BANNER_POSITIONS.find((p) => p.value === b.position)?.label} ·{' '}
                    <span className={b.is_active ? 'text-green-600' : 'text-gray-400'}>{b.is_active ? 'Activo' : 'Inactivo'}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => startEdit(b)} className="p-2 text-gray-400 hover:text-primary" title="Editar"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(b.id)} className="p-2 text-gray-400 hover:text-red-500" title="Eliminar"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SectionsTab() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-homepage-sections'],
    queryFn: () => adminHomepageService.sections().then((res) => res.data.data),
  });

  const sections = (data || []).slice().sort((a, b) => a.order - b.order);

  const startNew = () => setEditing({ ...emptySection });
  const startEdit = (s) => setEditing({
    ...s,
    limit: s.configuration?.limit ?? 8,
    image_url: s.configuration?.image_url ?? '',
    link_url: s.configuration?.link_url ?? '',
    link_text: s.configuration?.link_text ?? '',
    html: s.configuration?.html ?? '',
  });

  const buildConfiguration = (form) => {
    if (form.type === 'featured_properties' || form.type === 'areas') return { limit: Number(form.limit) || 8 };
    if (form.type === 'banner') return { image_url: form.image_url, link_url: form.link_url, link_text: form.link_text };
    if (form.type === 'custom_html') return { html: form.html };
    return {};
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: editing.name,
      type: editing.type,
      title: editing.title,
      subtitle: editing.subtitle,
      columns: Number(editing.columns) || 3,
      background_color: editing.background_color,
      is_active: editing.is_active,
      configuration: buildConfiguration(editing),
    };
    try {
      if (editing.id) {
        await adminHomepageService.updateSection(editing.id, payload);
      } else {
        await adminHomepageService.createSection(payload);
      }
      toast.success('Sección guardada');
      queryClient.invalidateQueries({ queryKey: ['admin-homepage-sections'] });
      setEditing(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo guardar la sección');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta sección?')) return;
    await adminHomepageService.deleteSection(id);
    queryClient.invalidateQueries({ queryKey: ['admin-homepage-sections'] });
  };

  const move = async (index, direction) => {
    const newOrder = [...sections];
    const target = index + direction;
    if (target < 0 || target >= newOrder.length) return;
    [newOrder[index], newOrder[target]] = [newOrder[target], newOrder[index]];
    await adminHomepageService.reorderSections(newOrder.map((s) => s.id));
    queryClient.invalidateQueries({ queryKey: ['admin-homepage-sections'] });
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="card space-y-4 max-w-xl">
        <h2 className="font-semibold text-primary">{editing.id ? 'Editar sección' : 'Nueva sección'}</h2>
        <input required placeholder="Nombre interno" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="input-field" />
        <select value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value })} className="input-field">
          {SECTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <input placeholder="Título visible" value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="input-field" />
        <input placeholder="Subtítulo" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} className="input-field" />

        {(editing.type === 'featured_properties' || editing.type === 'areas') && (
          <div>
            <label className="text-sm text-gray-500">Cantidad a mostrar</label>
            <input type="number" min="1" max="20" value={editing.limit} onChange={(e) => setEditing({ ...editing, limit: e.target.value })} className="input-field" />
          </div>
        )}

        {editing.type === 'banner' && (
          <>
            <SingleImageUploader label="Imagen" value={editing.image_url} onChange={(url) => setEditing({ ...editing, image_url: url })} aspectClass="aspect-video" />
            <div className="grid grid-cols-2 gap-4">
              <input placeholder="Link" value={editing.link_url} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} className="input-field" />
              <input placeholder="Texto del botón" value={editing.link_text} onChange={(e) => setEditing({ ...editing, link_text: e.target.value })} className="input-field" />
            </div>
          </>
        )}

        {editing.type === 'custom_html' && (
          <textarea rows={6} placeholder="<div>...</div>" value={editing.html} onChange={(e) => setEditing({ ...editing, html: e.target.value })} className="input-field font-mono text-sm" />
        )}

        {(editing.type === 'featured_properties' || editing.type === 'banner') && (
          <div>
            <label className="text-sm text-gray-500">Columnas</label>
            <input type="number" min="1" max="6" value={editing.columns} onChange={(e) => setEditing({ ...editing, columns: e.target.value })} className="input-field" />
          </div>
        )}

        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
          Activa
        </label>

        <div className="flex gap-3">
          <button type="submit" className="btn-primary">Guardar</button>
          <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancelar</button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <button onClick={startNew} className="btn-primary flex items-center gap-2 mb-6">
        <Plus className="w-4 h-4" /> Nueva sección
      </button>

      {isLoading ? (
        <p className="text-gray-400">Cargando...</p>
      ) : sections.length === 0 ? (
        <div className="card text-center py-12">
          <LayoutGrid className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">Todavía no hay secciones. La home muestra el contenido por defecto.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((s, i) => (
            <div key={s.id} className="card flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium text-primary truncate">{s.title || s.name}</p>
                <p className="text-sm text-gray-500">
                  {SECTION_TYPES.find((t) => t.value === s.type)?.label} ·{' '}
                  <span className={s.is_active ? 'text-green-600' : 'text-gray-400'}>{s.is_active ? 'Activa' : 'Inactiva'}</span>
                </p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="p-2 text-gray-400 hover:text-primary disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
                <button onClick={() => move(i, 1)} disabled={i === sections.length - 1} className="p-2 text-gray-400 hover:text-primary disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
                <button onClick={() => startEdit(s)} className="p-2 text-gray-400 hover:text-primary" title="Editar"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(s.id)} className="p-2 text-gray-400 hover:text-red-500" title="Eliminar"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminHomepageEditorPage() {
  const [tab, setTab] = useState('sections');

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-1">Editor de inicio</h1>
      <p className="text-gray-500 mb-6">Armá la home pública: banners y secciones, y el orden en que aparecen.</p>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('sections')} className={`px-4 py-2 rounded-full text-sm font-medium ${tab === 'sections' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>Secciones</button>
        <button onClick={() => setTab('banners')} className={`px-4 py-2 rounded-full text-sm font-medium ${tab === 'banners' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>Banners</button>
      </div>

      {tab === 'sections' ? <SectionsTab /> : <BannersTab />}
    </div>
  );
}

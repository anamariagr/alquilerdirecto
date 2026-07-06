import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { SlidersHorizontal, X, Map as MapIcon, List, Bookmark } from 'lucide-react';
import { propertyService, favoriteService, savedSearchService } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import PropertyCard from '../../components/properties/PropertyCard';
import PropertiesMap from '../../components/properties/PropertiesMap';
import { useDocumentTitle } from '../../utils/useDocumentTitle';
import { CABA_BARRIOS, GBA_LOCALIDADES } from '../../constants/areas';

const PROPERTY_TYPES = [
  { value: '', label: 'Todos' },
  { value: 'departamento', label: 'Departamento' },
  { value: 'casa', label: 'Casa' },
  { value: 'ph', label: 'PH' },
  { value: 'oficina', label: 'Oficina' },
  { value: 'local', label: 'Local' },
  { value: 'terreno', label: 'Terreno' },
  { value: 'cochera', label: 'Cochera' },
];

const AMENITIES = [
  { value: 'cochera', label: 'Cochera' },
  { value: 'balcon', label: 'Balcón' },
  { value: 'pileta', label: 'Pileta' },
  { value: 'terraza', label: 'Terraza' },
  { value: 'parrilla', label: 'Parrilla' },
  { value: 'seguridad', label: 'Seguridad' },
  { value: 'apto_credito', label: 'Apto crédito' },
  { value: 'apto_profesional', label: 'Apto profesional' },
];

const emptyFilters = {
  property_type: '',
  city: '',
  neighborhood: '',
  currency: '',
  min_price: '',
  max_price: '',
  rooms: '',
  bedrooms: '',
  bathrooms: '',
  amenities: [],
  sort: 'recent',
};

export default function PropertiesListPage() {
  useDocumentTitle('Propiedades en alquiler');
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...emptyFilters,
    neighborhood: searchParams.get('neighborhood') || '',
    property_type: searchParams.get('property_type') || '',
  }));
  const [showFilters, setShowFilters] = useState(!!searchParams.get('neighborhood'));
  const [view, setView] = useState('list');
  const [savingSearch, setSavingSearch] = useState(false);

  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && !(Array.isArray(v) && v.length === 0))
  );
  if (params.amenities?.length) params.amenities = params.amenities.join(',');
  if (params.sort === 'recent') delete params.sort;

  const { data, isLoading } = useQuery({
    queryKey: ['properties', params],
    queryFn: () => propertyService.index(params).then((res) => res.data),
  });

  const { data: favorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => favoriteService.index().then((res) => res.data.data),
    enabled: isAuthenticated,
  });
  const favoriteIds = new Set((favorites || []).map((f) => f.id));

  const properties = data?.data || [];
  const total = data?.meta?.total ?? 0;

  const toggleAmenity = (value) => {
    setFilters((f) => ({
      ...f,
      amenities: f.amenities.includes(value)
        ? f.amenities.filter((a) => a !== value)
        : [...f.amenities, value],
    }));
  };

  const handleToggleFavorite = async (propertyId) => {
    try {
      if (favoriteIds.has(propertyId)) {
        await favoriteService.remove(propertyId);
      } else {
        await favoriteService.add(propertyId);
      }
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar favoritos');
    }
  };

  const handleSaveSearch = async () => {
    const name = prompt('¿Cómo querés llamar a esta búsqueda?');
    if (!name) return;
    setSavingSearch(true);
    try {
      await savedSearchService.store({ name, filters: params });
      toast.success('Búsqueda guardada. Te vamos a avisar por WhatsApp cuando aparezca algo nuevo.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo guardar la búsqueda');
    } finally {
      setSavingSearch(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-primary mb-1">Propiedades en alquiler</h1>
      <p className="text-gray-500 mb-6">{isLoading ? 'Buscando...' : `${total} propiedades encontradas`}</p>

      {/* Tabs por tipo */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {PROPERTY_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setFilters((f) => ({ ...f, property_type: t.value }))}
            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filters.property_type === t.value
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setShowFilters((s) => !s)}
          className="flex items-center gap-2 text-sm font-medium text-primary border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50"
        >
          <SlidersHorizontal className="w-4 h-4" /> Filtros
        </button>

        <div className="flex items-center gap-3">
          <div className="flex border border-gray-300 rounded-lg overflow-hidden">
            <button
              onClick={() => setView('list')}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm ${view === 'list' ? 'bg-primary text-white' : 'text-gray-600'}`}
            >
              <List className="w-4 h-4" /> Lista
            </button>
            <button
              onClick={() => setView('map')}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm ${view === 'map' ? 'bg-primary text-white' : 'text-gray-600'}`}
            >
              <MapIcon className="w-4 h-4" /> Mapa
            </button>
          </div>

          <select
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2"
          >
            <option value="recent">Más recientes</option>
            <option value="price_asc">Precio: menor a mayor</option>
            <option value="price_desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>

      {showFilters && (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-primary">Filtros</h2>
            <div className="flex items-center gap-4">
              {isAuthenticated && (
                <button
                  onClick={handleSaveSearch}
                  disabled={savingSearch}
                  className="text-sm text-gray-500 hover:text-primary flex items-center gap-1 disabled:opacity-50"
                >
                  <Bookmark className="w-4 h-4" /> Guardar búsqueda
                </button>
              )}
              <button onClick={() => setFilters(emptyFilters)} className="text-sm text-gray-500 hover:text-primary flex items-center gap-1">
                <X className="w-4 h-4" /> Limpiar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <select
              value={filters.neighborhood}
              onChange={(e) => setFilters((f) => ({ ...f, neighborhood: e.target.value }))}
              className="input-field"
            >
              <option value="">Barrio / localidad</option>
              <optgroup label="CABA">
                {CABA_BARRIOS.map((b) => <option key={b} value={b}>{b}</option>)}
              </optgroup>
              <optgroup label="Alrededores (GBA)">
                {GBA_LOCALIDADES.map((b) => <option key={b} value={b}>{b}</option>)}
              </optgroup>
            </select>
            <input
              placeholder="Ciudad"
              value={filters.city}
              onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
              className="input-field"
            />
            <select
              value={filters.currency}
              onChange={(e) => setFilters((f) => ({ ...f, currency: e.target.value }))}
              className="input-field"
            >
              <option value="">ARS / USD</option>
              <option value="ARS">ARS</option>
              <option value="USD">USD</option>
            </select>
            <div />
            <input
              type="number"
              placeholder="Precio mín."
              value={filters.min_price}
              onChange={(e) => setFilters((f) => ({ ...f, min_price: e.target.value }))}
              className="input-field"
            />
            <input
              type="number"
              placeholder="Precio máx."
              value={filters.max_price}
              onChange={(e) => setFilters((f) => ({ ...f, max_price: e.target.value }))}
              className="input-field"
            />
            <input
              type="number"
              placeholder="Ambientes mín."
              value={filters.rooms}
              onChange={(e) => setFilters((f) => ({ ...f, rooms: e.target.value }))}
              className="input-field"
            />
            <input
              type="number"
              placeholder="Dormitorios mín."
              value={filters.bedrooms}
              onChange={(e) => setFilters((f) => ({ ...f, bedrooms: e.target.value }))}
              className="input-field"
            />
            <input
              type="number"
              placeholder="Baños mín."
              value={filters.bathrooms}
              onChange={(e) => setFilters((f) => ({ ...f, bathrooms: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="mt-4">
            <p className="text-sm font-medium text-gray-600 mb-2">Amenities</p>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((a) => (
                <button
                  key={a.value}
                  onClick={() => toggleAmenity(a.value)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    filters.amenities.includes(a.value)
                      ? 'bg-accent border-accent text-primary font-medium'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-16 text-gray-400">Cargando propiedades...</div>
      ) : properties.length === 0 ? (
        <div className="text-center py-16 text-gray-400">No encontramos propiedades con esos filtros.</div>
      ) : view === 'map' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" style={{ minHeight: 500 }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-y-auto" style={{ maxHeight: 600 }}>
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavorite={favoriteIds.has(property.id)}
                onToggleFavorite={isAuthenticated ? handleToggleFavorite : undefined}
              />
            ))}
          </div>
          <div style={{ height: 600 }}>
            <PropertiesMap properties={properties} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavorite={favoriteIds.has(property.id)}
              onToggleFavorite={isAuthenticated ? handleToggleFavorite : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

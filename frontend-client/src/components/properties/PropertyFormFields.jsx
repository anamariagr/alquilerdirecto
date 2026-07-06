import { GalleryUploader } from '../forms/ImageUploader';
import MapPicker from '../forms/MapPicker';
import { CABA_BARRIOS, GBA_LOCALIDADES } from '../../constants/areas';

export const PROPERTY_TYPES = [
  { value: 'departamento', label: 'Departamento' },
  { value: 'casa', label: 'Casa' },
  { value: 'ph', label: 'PH' },
  { value: 'oficina', label: 'Oficina' },
  { value: 'local', label: 'Local' },
  { value: 'terreno', label: 'Terreno' },
  { value: 'cochera', label: 'Cochera' },
];

export const AMENITIES = [
  { value: 'cochera', label: 'Cochera' },
  { value: 'balcon', label: 'Balcón' },
  { value: 'pileta', label: 'Pileta' },
  { value: 'terraza', label: 'Terraza' },
  { value: 'parrilla', label: 'Parrilla' },
  { value: 'seguridad', label: 'Seguridad' },
  { value: 'apto_credito', label: 'Apto crédito' },
  { value: 'apto_profesional', label: 'Apto profesional' },
];

export const initialPropertyForm = {
  property_type: 'departamento',
  address: '',
  city: '',
  neighborhood: '',
  rooms: 1,
  bedrooms: '',
  bathrooms: 1,
  has_kitchen: true,
  covered_area_m2: '',
  total_area_m2: '',
  age: '',
  price: '',
  currency: 'ARS',
  expenses: '',
  amenities: [],
  images: [],
  description: '',
  latitude: null,
  longitude: null,
};

export function buildPropertyPayload(form) {
  return {
    ...form,
    bedrooms: form.bedrooms === '' ? null : Number(form.bedrooms),
    covered_area_m2: form.covered_area_m2 === '' ? null : Number(form.covered_area_m2),
    total_area_m2: form.total_area_m2 === '' ? null : Number(form.total_area_m2),
    age: form.age === '' ? null : Number(form.age),
    expenses: form.expenses === '' ? null : Number(form.expenses),
  };
}

export default function PropertyFormFields({ form, set, setForm, step }) {
  const showAll = !step;
  const show = (key) => showAll || step === key;

  const toggleAmenity = (value) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(value)
        ? f.amenities.filter((a) => a !== value)
        : [...f.amenities, value],
    }));
  };

  const handleNeighborhoodChange = (value) => {
    setForm((f) => ({
      ...f,
      neighborhood: value,
      // Si todavía no cargó ciudad, la completamos según el barrio/localidad elegido.
      city: f.city || (CABA_BARRIOS.includes(value) ? 'CABA' : value),
    }));
  };

  return (
    <>
      {show('location') && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-primary">Ubicación</h2>
          <select value={form.property_type} onChange={(e) => set('property_type', e.target.value)} className="input-field">
            {PROPERTY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <input required placeholder="Dirección" value={form.address} onChange={(e) => set('address', e.target.value)} className="input-field" />
          <div className="grid grid-cols-2 gap-4">
            <select
              required
              value={form.neighborhood}
              onChange={(e) => handleNeighborhoodChange(e.target.value)}
              className="input-field"
            >
              <option value="" disabled>Barrio / localidad</option>
              <optgroup label="CABA">
                {CABA_BARRIOS.map((b) => <option key={b} value={b}>{b}</option>)}
              </optgroup>
              <optgroup label="Alrededores (GBA)">
                {GBA_LOCALIDADES.map((b) => <option key={b} value={b}>{b}</option>)}
              </optgroup>
            </select>
            <input required placeholder="Ciudad" value={form.city} onChange={(e) => set('city', e.target.value)} className="input-field" />
          </div>
          <MapPicker
            latitude={form.latitude}
            longitude={form.longitude}
            onChange={(lat, lng) => setForm((f) => ({ ...f, latitude: lat, longitude: lng }))}
          />
        </div>
      )}

      {show('details') && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-primary">Características</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-sm text-gray-500">Ambientes</label>
              <input required type="number" min="1" value={form.rooms} onChange={(e) => set('rooms', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Dormitorios</label>
              <input type="number" min="0" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Baños</label>
              <input required type="number" min="1" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Antigüedad (años)</label>
              <input type="number" min="0" value={form.age} onChange={(e) => set('age', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Sup. cubierta (m²)</label>
              <input type="number" min="0" value={form.covered_area_m2} onChange={(e) => set('covered_area_m2', e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500">Sup. total (m²)</label>
              <input type="number" min="0" value={form.total_area_m2} onChange={(e) => set('total_area_m2', e.target.value)} className="input-field" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={form.has_kitchen} onChange={(e) => set('has_kitchen', e.target.checked)} />
            Tiene cocina
          </label>
        </div>
      )}

      {show('price') && (
        <>
          <div className="card space-y-4">
            <h2 className="font-semibold text-primary">Precio</h2>
            <div className="grid grid-cols-3 gap-4">
              <input required type="number" min="0" placeholder="Precio" value={form.price} onChange={(e) => set('price', e.target.value)} className="input-field col-span-2" />
              <select value={form.currency} onChange={(e) => set('currency', e.target.value)} className="input-field">
                <option value="ARS">ARS</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <input type="number" min="0" placeholder="Expensas (opcional)" value={form.expenses} onChange={(e) => set('expenses', e.target.value)} className="input-field" />
          </div>

          <div className="card">
            <h2 className="font-semibold text-primary mb-3">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {AMENITIES.map((a) => (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => toggleAmenity(a.value)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    form.amenities.includes(a.value)
                      ? 'bg-accent border-accent text-primary font-medium'
                      : 'border-gray-300 text-gray-600 hover:border-gray-400'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {show('media') && (
        <>
          <div className="card">
            <GalleryUploader value={form.images} onChange={(v) => set('images', v)} min={0} label="Fotos de la propiedad" />
          </div>

          <div className="card">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
            <textarea
              rows={5}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              className="input-field"
              placeholder="Contale a los interesados sobre la propiedad..."
            />
          </div>
        </>
      )}
    </>
  );
}

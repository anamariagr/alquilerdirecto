import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { Search, Loader2 } from 'lucide-react';
import './leafletIcons';

const BUENOS_AIRES_CENTER = [-34.6037, -58.3816];
// Bounding box aproximado de CABA + GBA, para acotar la búsqueda de Nominatim.
const BUENOS_AIRES_VIEWBOX = '-59.3,-35.3,-57.5,-34.0';

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function MapPicker({ latitude, longitude, onChange }) {
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);

  const position = latitude && longitude ? [Number(latitude), Number(longitude)] : BUENOS_AIRES_CENTER;

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!search.trim()) return;
    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search)}&viewbox=${BUENOS_AIRES_VIEWBOX}&bounded=1&limit=1`;
      const res = await fetch(url);
      const results = await res.json();
      if (results[0]) {
        onChange(parseFloat(results[0].lat), parseFloat(results[0].lon));
      }
    } catch {
      // Si Nominatim falla, el usuario siempre puede marcar el pin manualmente en el mapa.
    } finally {
      setSearching(false);
    }
  };

  return (
    <div>
      {/* No es un <form> a propósito: este componente se usa dentro de otros forms
          (ej. CreatePropertyPage) y los forms anidados son inválidos en HTML. */}
      <div className="flex gap-2 mb-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(e); }}
          placeholder="Buscar dirección (ej: Av. Corrientes 1234, CABA)"
          className="input-field flex-1"
        />
        <button type="button" onClick={handleSearch} disabled={searching} className="btn-outline px-4 flex items-center gap-2 disabled:opacity-50">
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </button>
      </div>

      <div className="rounded-xl overflow-hidden border border-gray-200" style={{ height: 320 }}>
        <MapContainer center={position} zoom={latitude ? 16 : 12} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          {latitude && longitude && <Marker position={position} />}
        </MapContainer>
      </div>
      <p className="text-xs text-gray-400 mt-1.5">Buscá la dirección o hacé clic en el mapa para marcar la ubicación exacta.</p>
    </div>
  );
}

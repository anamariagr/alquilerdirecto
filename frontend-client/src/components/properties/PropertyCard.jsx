import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, MapPin, Heart, Home } from 'lucide-react';

const PROPERTY_TYPE_LABELS = {
  casa: 'Casa',
  departamento: 'Departamento',
  ph: 'PH',
  oficina: 'Oficina',
  local: 'Local',
  terreno: 'Terreno',
  cochera: 'Cochera',
};

function formatPrice(price, currency) {
  const symbol = currency === 'USD' ? 'US$' : '$';
  const value = Number(price).toLocaleString('es-AR', { maximumFractionDigits: 0 });
  return `${symbol} ${value}`;
}

export default function PropertyCard({ property, isFavorite, onToggleFavorite }) {
  const cover = property.images?.[0];

  return (
    <Link
      to={`/propiedades/${property.id}`}
      className="block bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
    >
      <div className="relative aspect-[4/3] bg-gray-100">
        {cover ? (
          <img src={cover} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <Home className="w-10 h-10" />
          </div>
        )}

        <span className="absolute top-3 left-3 bg-white/90 text-primary text-xs font-semibold px-2 py-1 rounded-lg">
          {PROPERTY_TYPE_LABELS[property.property_type] || property.property_type}
        </span>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleFavorite(property.id); }}
            className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center transition-colors"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
          </button>
        )}
      </div>

      <div className="p-4">
        <p className="text-lg font-bold text-primary">{formatPrice(property.price, property.currency)}</p>

        <p className="flex items-center gap-1 text-sm text-gray-500 mt-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">
            {property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city}
          </span>
        </p>

        <div className="flex items-center gap-3 mt-3 text-sm text-gray-600">
          {property.rooms && (
            <span className="flex items-center gap-1">
              <Home className="w-4 h-4" /> {property.rooms}
            </span>
          )}
          {property.bedrooms != null && (
            <span className="flex items-center gap-1">
              <Bed className="w-4 h-4" /> {property.bedrooms}
            </span>
          )}
          {property.bathrooms && (
            <span className="flex items-center gap-1">
              <Bath className="w-4 h-4" /> {property.bathrooms}
            </span>
          )}
          {(property.covered_area_m2 || property.total_area_m2) && (
            <span className="flex items-center gap-1">
              <Maximize className="w-4 h-4" /> {property.covered_area_m2 || property.total_area_m2} m²
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
